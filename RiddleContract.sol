// SPDX-License-Identifier: GPL-3.0

pragma solidity >=0.8.2 <0.9.0;

/**
 * @title Storage
 * @dev Store & retrieve value in a variable
 * @custom:dev-run-script ./scripts/deploy_with_ethers.ts
 */

contract RiddleContract {
    struct Riddle{
        bytes32 uuid;
        string riddle;        // The riddle question
        bytes32 answerHash;   // Hash of the correct answer (for security)
        address winner;       // Address of the solver (or address(0) if unsolved)
        bool isActive;        // Whether the riddle is still open
        uint256 timestamp;    // When the riddle was created
        uint256 prize;        // ETH prize amount for this riddle (in wei)
        bool isSolved;
    }

    struct wallet {
        uint256 balanceIn;
        uint256 depositNumber;
        uint256 numberOfWin;
        uint256 amountWon;
    }

    mapping(address => wallet) balances;

    event RiddleSolved(
        address indexed solver,
        bytes32 indexed riddleId,
        uint256 prize
    );

    event Deposit(
        address indexed depositor,
        uint256 amount,
        uint256 depositNumber
    );
    
    event NoFund();
    event NoRiddle();

    event NewRiddle(
        bytes32 uuid, 
        string riddle, 
        uint256 prize
    );

    Riddle[] private riddles;
    uint256 private riddleCounter;

    address botOwner;
    bool paused;
    event SetOwner(address indexed owner);

    constructor() {
        botOwner = msg.sender;
        emit SetOwner(msg.sender);
        paused = false;
    }

    modifier isPaused(){
        require(!paused, "Contract is paused");
        _;
    }

    modifier isOwner(){
        require(msg.sender == botOwner, "Not Owner");
        _;
    }

    function changeOwner(address _newOwner) public isOwner{
        botOwner = _newOwner;
    }

    function activatedbotOwner(bool _activate) public isOwner{
        paused = _activate;
    }

    function getPersonalParticipation() external view returns (uint256 depositNumber, uint256 balanceIn) {
        wallet storage w = balances[msg.sender];
        return (w.depositNumber, w.balanceIn);
    }

    function getPersonalWins() external view returns (uint256 numberOfWin, uint256 amountWon) {
        wallet storage w = balances[msg.sender];
        return (w.numberOfWin, w.amountWon);
    }

    function getAmountInContract() public view returns (uint256) {
        return address(this).balance;
    }

    function isARiddleAlreadyActive() private view returns (bool) {
        bool alreadyActive = false;
        for (uint256 i = 0; i < riddles.length; i++) {
            if (riddles[i].isActive && !riddles[i].isSolved) {
                alreadyActive = true;
                break;
            }
        }
        return alreadyActive;
    }

    function returnActiveRiddle() private view returns (uint256 index) {
        for (uint256 i = 0; i < riddles.length; i++) {
            if (riddles[i].isActive && !riddles[i].isSolved) {
                return i;
            }
        }
        revert("No active riddle");
    }

    function setRiddle( string calldata _riddle, string calldata _answer, uint256 amount) external isOwner isPaused {
        require(bytes(_riddle).length > 0, "Riddle is empty");
        require(bytes(_answer).length > 0, "Answer is empty");
        require(amount > 0, "Prize must be > 0");
        bytes32 uuid = keccak256(abi.encodePacked(block.timestamp,_riddle));
        
        riddles.push(
            Riddle({
                uuid : uuid,
                riddle: _riddle,
                answerHash: sha256(abi.encodePacked(_answer)),
                winner: address(0),
                isActive: false,
                timestamp: block.timestamp,
                prize: amount,
                isSolved : false
            })
        );
        riddleCounter++;
        activateANewRiddle();
    }

    function getActiveRiddle() public view returns (string memory question, uint256 prize) {
        for (uint256 i = 0; i < riddles.length; i++) {
            if (riddles[i].isActive && !riddles[i].isSolved) {
                return (riddles[i].riddle, riddles[i].prize);
            }
        }
        revert("No active riddle");
    }

    function solveActiveRiddle(string memory solution) public isPaused {
        uint256 index = returnActiveRiddle();
        Riddle storage riddle = riddles[index];
        require(riddle.isActive, "No active riddle to solve");
        bytes32 solutionHash = sha256(abi.encodePacked(solution));
        require(solutionHash == riddle.answerHash, "Wrong solution");
        
        riddle.isActive = false;
        riddle.isSolved = true;
        riddle.winner = msg.sender;
        uint256 prizeAmount = riddle.prize;
        (bool sent, ) = msg.sender.call{value: prizeAmount}("");
        require(sent, "Failed to send prize");
        balances[msg.sender].amountWon += prizeAmount;
        balances[msg.sender].numberOfWin++;
        emit RiddleSolved(msg.sender, riddle.uuid, prizeAmount);
        riddleCounter--;
        activateANewRiddle();
    }

    receive() external payable { // event si aucun riddle actif et sur solution
        balances[msg.sender].balanceIn += msg.value;  
        balances[msg.sender].depositNumber++;
        emit Deposit(msg.sender, msg.value,  balances[msg.sender].depositNumber);
        activateANewRiddle();
    }

    function activateANewRiddle() private {
        if(isARiddleAlreadyActive() || riddleCounter == 0){
            emit NoRiddle();
            return;
        }
        for (uint256 i = 0; i < riddles.length; i++) {
            if (address(this).balance >= riddles[i].prize && !riddles[i].isActive && !riddles[i].isSolved) {
                riddles[i].isActive = true;
                emit NewRiddle(riddles[i].uuid, riddles[i].riddle, riddles[i].prize);
                break;
            }
        }
        emit NoFund();
    }

    function getRiddleById(bytes32 _uuid) public view returns (
            string memory question,
            address winner,
            bool isActive,
            uint256 timestamp,
            uint256 prize,
            bool isSolved
        ) 
    {
        for (uint256 i = 0; i < riddles.length; i++) {
            if (riddles[i].uuid == _uuid) {
                Riddle storage r = riddles[i];
                return (
                    r.riddle,
                    r.winner,
                    r.isActive,
                    r.timestamp,
                    r.prize,
                    r.isSolved
                );
            }
        }
        revert("Riddle not found");
    }

    function getWaitingRiddleIds() public view returns (bytes32[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < riddles.length; i++) {
            if (!riddles[i].isSolved) {
                count++;
            }
        }
        bytes32[] memory ids = new bytes32[](count);
        uint256 j = 0;
        for (uint256 i = 0; i < riddles.length; i++) {
            if (!riddles[i].isSolved) {
                ids[j] = riddles[i].uuid;
                j++;
            }
        }
        return ids;
    }

    function getSolvedRiddleIds() public view returns (bytes32[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < riddles.length; i++) {
            if (riddles[i].isSolved) {
                count++;
            }
        }
        bytes32[] memory ids = new bytes32[](count);
        uint256 j = 0;
        for (uint256 i = 0; i < riddles.length; i++) {
            if (riddles[i].isSolved) {
                ids[j] = riddles[i].uuid;
                j++;
            }
        }
        return ids;
    }
}