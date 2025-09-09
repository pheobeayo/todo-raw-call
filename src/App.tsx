import { useEffect, useState } from "react";
import "./App.css";
import { decodeTodoStruct } from "./decode";
import abi from "./abi.json";
import { encodeFunctionData } from "viem";

type TByte = `0x${string}`;

export interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  on?: (eventName: string, listener: (...args: any[]) => void) => void;
  removeListener?: (
    eventName: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    listener: (...args: any[]) => void
  ) => void;
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
  providers?: EthereumProvider[];
  chainId?: string;
}

type WindowEthereum = typeof window & {
  ethereum?: EthereumProvider;
};

const sepoliaRpc = "https://rpc.sepolia.org";
const sepoliaChainId = "0xaa36a7";
const todoContract = "0xa2a631AE83e422Cdff66D2C7a24902a28c2b5D36";

const ethereum_window = (window as WindowEthereum).ethereum;

const makeRawCall = async (to: TByte, data: TByte): Promise<TByte> => {
  try {
    if (!ethereum_window) {
      throw new Error("MetaMask not available");
    }

    const result = await ethereum_window.request({
      method: "eth_call",
      params: [
        {
          to,
          data,
        },
        "latest",
      ],
    });

    return result as TByte;
  } catch (error) {
    console.error("Error in makeRawCall:", error);
    throw error;
  }
};

const detectProvider = async () => {
  if (typeof ethereum_window !== "undefined") {
    const [accounts, chainId] = await Promise.all(
      ["eth_accounts", "eth_chainId"].map((method) =>
        ethereum_window.request({ method })
      )
    );

    return { accounts: accounts as TByte[], chainId: chainId as TByte };
  } else {
    return {
      accounts: [],
      chainId: undefined,
    };
  }
};

function App() {
  const [chainId, setChainId] = useState<TByte>();
  const [accounts, setAccounts] = useState<TByte[]>([]);
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [updateTaskId, setUpdateTaskId] = useState("");
  const [updateTaskDescription, setUpdateTaskDescription] = useState("");
  const [completeTaskId, setCompleteTaskId] = useState("");
  const [getTaskId, setGetTaskId] = useState("");

  useEffect(() => {
    if (accounts[0] && chainId) {
      if (parseInt(chainId) === parseInt(sepoliaChainId)) {
        console.log("Chain Matched - Connected to Sepolia");
      } else {
        console.log("Chain Mismatch - Current:", chainId, "Expected:", sepoliaChainId);
        if (!ethereum_window) {
          alert("Wallet not Found");
        } else {
          ethereum_window
            .request({
              method: "wallet_switchEthereumChain",
              params: [{ chainId: sepoliaChainId }],
            })
            .catch((switchError) => {
              if (
                switchError.code === 4902 ||
                switchError.data?.originalError?.code === 4902
              ) {
                ethereum_window.request({
                  method: "wallet_addEthereumChain",
                  params: [
                    {
                      chainId: sepoliaChainId,
                      chainName: "Sepolia Testnet",
                      rpcUrls: [sepoliaRpc],
                    },
                  ],
                });
              }
            });
        }
      }
    }
  }, [accounts, chainId]);

  useEffect(() => {
    detectProvider().then(({ accounts, chainId }) => {
      setAccounts(accounts);
      setChainId(chainId);
    });
  }, []);

  useEffect(() => {
    ethereum_window?.on?.("accountsChanged", (accounts: TByte[]) =>
      setAccounts(accounts)
    );
  }, []);

  useEffect(() => {
    ethereum_window?.on?.("chainChanged", (chainId: TByte) => {
      console.log("Chain changed to:", chainId);
      setChainId(chainId);
    });
  }, []);

  const connectWallet = async () => {
    if (!ethereum_window) {
      alert("Wallet not Found");
    } else {
      await ethereum_window.request({
        method: "eth_requestAccounts",
      });
    }
  };

  const createTask = async () => {
    if (!newTaskDescription.trim()) return;
    
    try {
      const calldata = encodeFunctionData({
        abi,
        functionName: "createTask",
        args: [newTaskDescription],
      }) as TByte;

      if (!ethereum_window) {
        alert("Wallet not Found");
        return;
      }

      const result = await ethereum_window.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: accounts[0],
            to: todoContract,
            data: calldata,
            chainId: sepoliaChainId,
          },
        ],
      });

      console.log("Task creation transaction sent:", result);
      alert("Task creation transaction sent! Check your wallet for confirmation.");
      setNewTaskDescription("");
    } catch (error) {
      console.error("Error creating task:", error);
      alert(`Error creating task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const completeTask = async () => {
    if (!completeTaskId.trim()) return;
    
    try {
      const calldata = encodeFunctionData({
        abi,
        functionName: "completeTask",
        args: [BigInt(completeTaskId)],
      }) as TByte;

      if (!ethereum_window) {
        alert("Wallet not Found");
        return;
      }

      const result = await ethereum_window.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: accounts[0],
            to: todoContract,
            data: calldata,
            chainId: sepoliaChainId,
          },
        ],
      });

      console.log("Task completion transaction sent:", result);
      alert("Task completion transaction sent! Check your wallet for confirmation.");
      setCompleteTaskId("");
    } catch (error) {
      console.error("Error completing task:", error);
      alert(`Error completing task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const updateTask = async () => {
    if (!updateTaskId.trim() || !updateTaskDescription.trim()) return;
    
    try {
      const calldata = encodeFunctionData({
        abi,
        functionName: "updateTask",
        args: [BigInt(updateTaskId), updateTaskDescription],
      }) as TByte;

      if (!ethereum_window) {
        alert("Wallet not Found");
        return;
      }

      const result = await ethereum_window.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: accounts[0],
            to: todoContract,
            data: calldata,
            chainId: sepoliaChainId,
          },
        ],
      });

      console.log("Task update transaction sent:", result);
      alert("Task update transaction sent! Check your wallet for confirmation.");
      setUpdateTaskId("");
      setUpdateTaskDescription("");
    } catch (error) {
      console.error("Error updating task:", error);
      alert(`Error updating task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const getTask = async (taskId: string) => {
    if (!taskId.trim()) return;
    
    try {
      console.log("Getting task ID:", taskId);
      
      const calldata = encodeFunctionData({
        abi,
        functionName: "getTask",
        args: [BigInt(taskId)],
      }) as TByte;

      console.log("Encoded calldata:", calldata);

      const result = await makeRawCall(todoContract, calldata);
      console.log("Raw call result:", result);
      
      if (result && result !== "0x") {
        const decodedTask = decodeTodoStruct(result);
        console.log("Decoded task:", decodedTask[0]);
        alert(`Task ${taskId}:\nDescription: ${decodedTask[0].description}\nStatus: ${decodedTask[0].completed ? 'Completed' : 'Pending'}`);
      } else {
        console.log("Task not found - result was empty or 0x");
        alert("Task not found. The task might not exist or there was an error retrieving it.");
      }
    } catch (error) {
      console.error("Error getting task:", error);
      alert(`Error getting task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleGetTask = async () => {
    await getTask(getTaskId);
  };

  return (
    <div className="App">
      <h1>ToDo Contract Frontend</h1>
      
      {accounts.length > 0 ? (
        <div>
          <p>Connected: {accounts[0]}</p>
          
          <div className="section">
            <h2>Create Task</h2>
            <input
              type="text"
              placeholder="Task description"
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
            />
            <button onClick={createTask} disabled={!newTaskDescription.trim()}>
              Create Task
            </button>
          </div>

          <div className="section">
            <h2>Complete Task</h2>
            <input
              type="number"
              placeholder="Task ID"
              value={completeTaskId}
              onChange={(e) => setCompleteTaskId(e.target.value)}
            />
            <button onClick={completeTask} disabled={!completeTaskId.trim()}>
              Complete Task
            </button>
          </div>

          <div className="section">
            <h2>Update Task</h2>
            <input
              type="number"
              placeholder="Task ID"
              value={updateTaskId}
              onChange={(e) => setUpdateTaskId(e.target.value)}
            />
            <input
              type="text"
              placeholder="New description"
              value={updateTaskDescription}
              onChange={(e) => setUpdateTaskDescription(e.target.value)}
            />
            <button onClick={updateTask} disabled={!updateTaskId.trim() || !updateTaskDescription.trim()}>
              Update Task
            </button>
          </div>

          <div className="section">
            <h2>Get Task</h2>
            <input
              type="number"
              placeholder="Task ID"
              value={getTaskId}
              onChange={(e) => setGetTaskId(e.target.value)}
            />
            <button onClick={handleGetTask} disabled={!getTaskId.trim()}>
              Get Task
            </button>
          </div>
        </div>
      ) : (
        <div>
          <p>Not Connected</p>
          <button onClick={connectWallet}>Connect Wallet</button>
        </div>
      )}
    </div>
  );
}

export default App;