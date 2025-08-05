// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract DKPToken is ERC20, Ownable {
    constructor() ERC20("DKP Token", "DKP") Ownable(msg.sender) {
        // Mint 1 billion tokens to the deployer
        _mint(msg.sender, 1000000000 * 10 ** decimals());
    }
} 