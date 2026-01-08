let provider;
let signer;
let contract;
let selectedCandidateId = null;

// 🔴 REPLACE with your deployed address
const CONTRACT_ADDRESS = "0x56232490E6f51169Ff4a84aBcC15d67Fa00C4c3a";

// ABI matching your Solidity contract
const ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_name", "type": "string" }
    ],
    "name": "addCandidate",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_candidateId", "type": "uint256" }
    ],
    "name": "vote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_id", "type": "uint256" }
    ],
    "name": "getCandidate",
    "outputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" },
      { "internalType": "string", "name": "", "type": "string" },
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "candidatesCount",
    "outputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

async function connectWallet() {
  if (!window.ethereum) {
    alert("Please install MetaMask");
    return;
  }

  provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  signer = provider.getSigner();
  contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

  const address = await signer.getAddress();
  document.getElementById("account").innerText =
    "Connected: " + address;

  loadCandidates();
}

async function loadCandidates() {
  const container = document.getElementById("candidates");
  container.innerHTML = "";
  selectedCandidateId = null;

  const count = await contract.candidatesCount();

  for (let i = 1; i <= count; i++) {
    const c = await contract.getCandidate(i);

    const div = document.createElement("div");
    div.className = "candidate";

    div.innerHTML = `
      <label>
        <input type="radio" name="candidate" value="${c[0]}"
          onchange="selectCandidate(${c[0]})" />
        <strong>${c[1]}</strong><br/>
        Votes: ${c[2]}
      </label>
    `;

    container.appendChild(div);
  }

  const btn = document.createElement("button");
  btn.innerText = "Cast Vote";
  btn.onclick = castVote;
  container.appendChild(btn);
}

function selectCandidate(id) {
  selectedCandidateId = id;
}

async function castVote() {
  if (!selectedCandidateId) {
    alert("Please select a candidate");
    return;
  }

  try {
    const tx = await contract.vote(selectedCandidateId);
    alert("Transaction sent");
    await tx.wait();
    alert("Vote recorded on blockchain!");
    loadCandidates();
  } catch (err) {
    alert(err.reason || "Voting failed");
  }
}
