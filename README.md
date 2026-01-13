# airdrop-project
空投网站

1. 核心业务流程 (The Flow)
整个项目分为两个明显的阶段：
第一阶段 (Phase 1 - 凭证获取): 用户在前端 Mint (铸造) 一个 NFT。这个 NFT 代表了他们的“早期支持者”身份。
第二阶段 (Phase 2 - 权益兑换): 到了特定时间，你持有 NFT 的地址进行快照 (Snapshot)，部署代币合约，用户利用 NFT 资格去 Claim (领取) 代币空投。

2. 技术架构拆解
第一步：NFT 合约开发 ( The Credential)
需要部署一个 NFT 合约。对于这种“入场券”性质的 NFT，通常有两种标准选择：
ERC-1155 (推荐): 如果大家的 NFT 都是一样的（比如都叫 "Genesis Pass"），选这个。它可以极大地节省 Gas 费，且支持批量操作。

关键功能点：

不允许用户把这个 NFT 卖掉？加入“灵魂绑定（SBT）”逻辑，禁止 transfer。

Supply Limit: 限制总量（例如 100 个），制造稀缺性。

第二步：快照与白名单生成 (The Snapshot)
当要发空投时，不能直接把币打给用户（Push模式），因为 Gas 费。需要采用 Merkle Tree Airdrop (拉取模式)。

链下快照: 编写一个脚本（，扫描你NFT 合约，获取所有持有 NFT 的钱包地址列表。
生成 Merkle Tree:
利用这些地址生成一棵默克尔树 (Merkle Tree)。
计算出 Merkle Root (默克尔根)。
生成每个用户的 Merkle Proof (默克尔证明) JSON 文件，前端会用到。

第三步：空投合约开发 (The Airdrop Contract)
需要部署一个新的合约（，用于分发代币。
合约逻辑：
存储在第二步计算出的 Merkle Root。
编写 claim 函数：用户调用时，传入他们想领取的数量和前端生成的 proof。
合约验证 proof 和 root 是否匹配。如果匹配，且该用户没领过，则转账代币。
为什么这么做？ 这样只需要在合约里存一个 32 字节的 Hash 值（Root），而不是存几万个用户地址，极大地节省了存储成本。
