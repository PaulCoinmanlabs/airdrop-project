// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CoinmanlabsTokens is ERC20, ERC20Burnable, ERC20Pausable, Ownable {
    uint256 public taxRate = 5;
    address public treasury;

    mapping(address => bool) public isExcludedGromTax;

    event TaxRateUpdated(uint256 newRate);
    event TreasuryUpdated(address newTreasury);
    event TaxExclusionUpdated(address indexed account, bool isExcluded);

    constructor(
        address _treasury
    ) ERC20("CoinmanlabsToken", "CNL") {
        treasury = _treasury;

        isExcludedGromTax[msg.sender] = true;
        isExcludedGromTax[_treasury] = true;
        isExcludedGromTax[address(this)] = true;

        _mint(msg.sender, 1000000 * 10 ** decimals());
    }

    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal override(ERC20, ERC20Pausable) {
        super._beforeTokenTransfer(from, to, amount);
    }

    function transfer(
        address to,
        uint256 amount
    ) public virtual override returns (bool) {
        address owner = _msgSender();
        _transferWithTax(owner, to, amount);
        return true;
    }

    function transferFrom(
        address from,
        address to,
        uint256 amount
    ) public virtual override returns (bool) {
        address owner = _msgSender();
        _spendAllowance(from, owner, amount);
        _transferWithTax(from, to, amount);
        return true;
    }

    function _transferWithTax(
        address from,
        address to,
        uint256 amount
    ) internal {
        require(from != address(0), "ERC20: transfer from the zero address");
        require(to != address(0), "ERC20: transfer to the zero address");

        uint256 taxAmont = 0;
        uint256 sendAmount = amount;

        if(!isExcludedGromTax[from] && !isExcludedGromTax[to]){
            taxAmont = (amount * taxRate) / 100;
            sendAmount = amount - taxAmont;
        }

        if(taxAmont > 0){
            super._transfer(from, treasury, taxAmont);
        }

        super._transfer(from,to,sendAmount);
    }

    function pause() public onlyOwner{
        _pause();
    }

    function unpause() public onlyOwner{
        _unpause();
    }

    function setTaxRate(uint256 _taxRate) public onlyOwner {
        require(_taxRate <= 20, "Tax too high!"); 
        taxRate = _taxRate;
        emit TaxRateUpdated(_taxRate);
    }

    function setTreasury(address _treasury) public onlyOwner {
        treasury = _treasury;
        emit TreasuryUpdated(_treasury);
    }

    function setExcludedFromTax(address account, bool excluded) public onlyOwner {
        isExcludedGromTax[account] = excluded;
        emit TaxExclusionUpdated(account, excluded);
    }
}
