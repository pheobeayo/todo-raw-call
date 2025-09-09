import { decodeAbiParameters } from "viem";

interface Task {
  id: bigint;
  description: string;
  completed: boolean;
}

const decodeTodoStruct = (data: `0x${string}`): readonly [Task] =>
  decodeAbiParameters(
    [
      {
        components: [
          {
            internalType: "uint256",
            name: "id",
            type: "uint256",
          },
          {
            internalType: "string",
            name: "description",
            type: "string",
          },
          {
            internalType: "bool",
            name: "completed",
            type: "bool",
          },
        ],
        internalType: "struct ToDo.Task",
        name: "",
        type: "tuple",
      },
    ],
    data
  );

export { decodeTodoStruct, type Task };