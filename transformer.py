"""像素教室 · 第 21 章图 1，沿 21 个模块读懂 Transformer。

用课程环境执行 python transformer.py 即可，无需下载数据或模型。
参考 Vaswani 等的 Attention Is All You Need，图 1 及第 3 节。
https://arxiv.org/abs/1706.03762

保留原始模型的后归一化、正弦位置编码、残差连接和共享词表权重。
为方便在 CPU 上演示，模型宽度缩为 32，每层 4 个头，前馈宽度为 128。
编码器和解码器各 6 层。示例只演示一次训练更新，用固定学习率。
批次内源句等长、目标句等长，无填充词。两个序列的长度可以不同。
"""

import math

import torch
from torch import nn
from torch.nn import functional as F


def make_layer(width, heads, decoder=False):
    """每调用一次就新建一套子层，重复的层各自学习自己的参数。"""
    parts = nn.ModuleDict({
        "self_attn": nn.MultiheadAttention(width, heads, batch_first=True),
        "self_norm": nn.LayerNorm(width),
        "ffn": nn.Sequential(
            nn.Linear(width, 4 * width),
            nn.ReLU(),
            nn.Linear(4 * width, width),
        ),
        "ffn_norm": nn.LayerNorm(width),
    })
    if decoder:
        parts["cross_attn"] = nn.MultiheadAttention(width, heads, batch_first=True)
        parts["cross_norm"] = nn.LayerNorm(width)
    return parts


class Transformer(nn.Module):
    def __init__(self, vocab_size, width=32, heads=4, layers=6):
        super().__init__()
        # 正弦与余弦成对出现，每个注意力头分到相同数量的通道。
        if width % 2 or width % heads or layers < 1:
            raise ValueError("宽度须为偶数且能被头数整除，层数至少为 1")
        self.width = width
        self.embedding = nn.Embedding(vocab_size, width)
        nn.init.normal_(self.embedding.weight, std=width ** -0.5)
        self.dropout = nn.Dropout(0.1)
        self.encoder = nn.ModuleList(make_layer(width, heads) for _ in range(layers))
        self.decoder = nn.ModuleList(make_layer(width, heads, decoder=True) for _ in range(layers))
        self.output = nn.Linear(width, vocab_size, bias=False)
        # 源词嵌入、目标词嵌入、输出投影共享一张词表。
        self.output.weight = self.embedding.weight

    def forward(self, src_ids, labels, bos_id=0):
        # 模块 01 输入序列
        # 两个输入均为整数编号，形状是 [批次, 序列长度]。
        src_len = src_ids.size(1)
        tgt_len = labels.size(1)

        # 模块 02 源词嵌入
        scale = math.sqrt(self.width)
        src = self.embedding(src_ids) * scale

        # 模块 03 正弦位置编码
        # 每对通道共享一个频率，偶数通道取正弦，奇数通道取余弦。
        positions = torch.arange(max(src_len, tgt_len), device=src.device)[:, None]
        even = torch.arange(0, self.width, 2, device=src.device)
        angles = positions / (10000.0 ** (even / self.width))
        pe = torch.stack([angles.sin(), angles.cos()], dim=-1).flatten(1)

        # 模块 04 源词向量加位置
        x = self.dropout(src + pe[:src_len])

        # 模块 05 编码器多头自注意力
        for layer in self.encoder:
            # 传入同一个 x，注意力层内部用不同权重把它投影成 Q、K、V。
            context, _ = layer["self_attn"](x, x, x, need_weights=False)

            # 模块 06 第一条残差与归一化
            x = layer["self_norm"](x + self.dropout(context))

            # 模块 07 逐位置前馈网络
            update = layer["ffn"](x)

            # 模块 08 第二条残差与归一化
            x = layer["ffn_norm"](x + self.dropout(update))

        # 模块 09 全序列表示
        # 保存全部源位置，形状为 [批次, 源长度, 通道数]。
        memory = x

        # 模块 10 目标序列右移
        # 例：用 [开始, 我, 爱] 作为输入，预测 [我, 爱, 猫]。
        start = torch.full_like(labels[:, :1], bos_id)
        tgt_ids = torch.cat([start, labels[:, :-1]], dim=1)

        # 模块 11 目标词嵌入
        tgt = self.embedding(tgt_ids) * scale

        # 模块 12 目标位置编码
        tgt_pe = pe[:tgt_len]

        # 模块 13 目标词向量加位置
        y = self.dropout(tgt + tgt_pe)

        # 模块 14 掩码多头自注意力
        # nn.MultiheadAttention 的布尔掩码里，True 表示禁止读取。
        blocked = torch.ones(tgt_len, tgt_len, dtype=torch.bool, device=y.device).triu(1)
        for layer in self.decoder:
            prefix, _ = layer["self_attn"](y, y, y, attn_mask=blocked, need_weights=False)

            # 模块 15 掩码注意力的残差与归一化
            y = layer["self_norm"](y + self.dropout(prefix))

            # 模块 16 多头交叉注意力
            # Q 来自目标前缀，K 和 V 来自源句。保留每个头的权重，便于观察。
            read, cross = layer["cross_attn"](
                query=y, key=memory, value=memory, average_attn_weights=False
            )

            # 模块 17 交叉注意力的残差与归一化
            y = layer["cross_norm"](y + self.dropout(read))

            # 模块 18 解码器逐位置前馈网络
            update = layer["ffn"](y)

            # 模块 19 解码器最后一条残差与归一化
            y = layer["ffn_norm"](y + self.dropout(update))

        # 模块 20 投影到共享词表
        logits = self.output(y)

        # 模块 21 逐位置输出概率
        probabilities = logits.softmax(dim=-1)
        return logits, probabilities, cross


def demo():
    torch.manual_seed(21)
    model = Transformer(vocab_size=16)
    source = torch.tensor([[1, 2, 3, 4, 5], [5, 4, 3, 2, 1]])
    target = torch.tensor([[6, 7, 8], [9, 10, 11]])

    # 训练时直接将分数交给交叉熵，避免重复应用 Softmax。
    optimizer = torch.optim.Adam(model.parameters(), lr=0.001, betas=(0.9, 0.98), eps=1e-9)
    model.train()
    logits, _, _ = model(source, target)
    loss = F.cross_entropy(logits.flatten(0, 1), target.flatten(), label_smoothing=0.1)
    loss.backward()
    optimizer.step()
    print("本次更新前的损失", round(loss.item(), 4))

    # 关闭 Dropout，再做对照。仅改变第二个标签，右移后只改变第三个输入。
    model.eval()
    with torch.no_grad():
        scores, probs, weights = model(source, target)
        changed = target.clone()
        changed[:, 1] = 12
        other_scores, _, _ = model(source, changed)
        torch.testing.assert_close(scores[:, :2], other_scores[:, :2])
        torch.testing.assert_close(probs.sum(-1), torch.ones_like(probs[..., 0]))
        torch.testing.assert_close(weights.sum(-1), torch.ones_like(weights[..., 0]))
        print("前两个预测不受未来输入影响，每行概率和注意力权重之和均为 1。")
        print("输出概率 [批次, 目标位置, 词表]", tuple(probs.shape))
        print("末层交叉注意力 [批次, 头, 目标位置, 源位置]", tuple(weights.shape))
        print("第一句、第一个头的权重矩阵，3 行查询分别读取 5 个源位置")
        print(weights[0, 0])


if __name__ == "__main__":
    demo()
