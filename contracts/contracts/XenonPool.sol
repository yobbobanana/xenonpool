// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract XenonPool {
    mapping(address => uint256) public shares;
    uint256 public totalShares;
    uint256 public totalLiquidity;
    address[] public providers;
    mapping(address => bool) private isProvider;
    function addLiquidity() external payable {
        require(msg.value > 0, "no ETH");
        uint256 share = totalShares == 0 ? msg.value : (msg.value * totalShares) / totalLiquidity;
        shares[msg.sender] += share; totalShares += share; totalLiquidity += msg.value;
        if (!isProvider[msg.sender]) { providers.push(msg.sender); isProvider[msg.sender] = true; }
    }
    function removeLiquidity(uint256 shareAmt) external {
        require(shares[msg.sender] >= shareAmt, "insufficient shares");
        uint256 ethAmt = (shareAmt * totalLiquidity) / totalShares;
        shares[msg.sender] -= shareAmt; totalShares -= shareAmt; totalLiquidity -= ethAmt;
        payable(msg.sender).transfer(ethAmt);
    }
    function getShare(address user) external view returns (uint256) { return shares[user]; }
    function getMyEth(address user) external view returns (uint256) {
        if (totalShares == 0) return 0;
        return (shares[user] * totalLiquidity) / totalShares;
    }
    function totalProviders() external view returns (uint256) { return providers.length; }
}