// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract GenesisPass is ERC1155, Ownable {
    // ERC1155跟ERC721不一样 只有相同的id
    uint256 public constant PASS_ID = 1;

    // ERC1155 默认不记录总数
    uint256 public mintedCount = 0;

    // 记录总量
    uint256 public  MAX_SUPPLY = 100;

    // 时间限制
    uint256 public mintStartTime;
    uint256 public mintEndTime;
   
    // 记录是否已经执行过销毁
    bool public isSupplyPermanentlyLocked = false;

    event SupplyReduced(uint256 oldSupply, uint newSupply);

    constructor(
        string memory _uri,
        uint256 _startTime,
        uint256 _endTime
    ) ERC1155(_uri) {
        mintStartTime = _startTime;
        mintEndTime = _endTime;
    }

    function mintPass() public {
        require(block.timestamp >= mintStartTime, "Minting has not started");
        require(block.timestamp <= mintEndTime, "Minting has end");
        require(mintedCount <= MAX_SUPPLY, "Max Supply reached");
        require(balanceOf(msg.sender, PASS_ID) == 0, "You already have a pass");

        mintedCount++;
        _mint(msg.sender, PASS_ID, 1, "");
    }

    function setURI(string memory newUri) public onlyOwner {
        _setURI(newUri);
    }

    function setMintWindow(
        uint256 _startTime,
        uint256 _duration
    ) external onlyOwner {
        mintStartTime = _startTime;
        mintEndTime = _startTime + _duration;
    }

    function _beforeTokenTransfer(
        address operator,
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) internal override{
        // 必须先调用父类的保证基础功能正常
      super._beforeTokenTransfer(operator,from,to,ids,amounts,data);
      // 如果from是0地址则说明是mint 如果to是0地址则说明是burn
      require(from == address(0) || to == address(0), "Soulbound: Transfer is not allowed");
    }
    
    // 如果时间到了 还没有mint完的则全部进行burn
    function burnRemainingPasses() external onlyOwner{
        require(block.timestamp >= mintEndTime, "Minting is still active");
        require(!isSupplyPermanentlyLocked , "Supply alreadly locked");
        
        // 将最大总量修改
        uint256 oldSupply = MAX_SUPPLY;
        MAX_SUPPLY = mintedCount;

        isSupplyPermanentlyLocked = true;
        emit SupplyReduced(oldSupply, MAX_SUPPLY);
    }
}
