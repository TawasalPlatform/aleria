import { Edge, Node } from "@xyflow/react";

const position = { x: 0, y: 0 };
const edgeType = "smoothstep";

export type UserData = {
  name: string;
  role: string;
  team: string;
  email: string;
};

export type GroupData = {
  label: string | null;
};

export const initialNodes: Node<UserData | GroupData>[] = [
  {
    id: "A",
    type: "group",
    data: { label: null },
    position: { x: 0, y: 0 },
    style: {
      width: 300,
      height: 300,
    },
  },
  {
    id: "1",
    data: {
      name: "John Doe",
      role: "Chief Executive Officer",
      team: "Management",
      email: "john.doe@company.com",
    },
    position,
    type: "userNode",
    parentId: "A",
    extent: "parent",
  },
  {
    id: "2",
    data: {
      name: "Jane Smith",
      role: "Chief Operating Officer",
      team: "Management",
      email: "jane.smith@company.com",
    },
    position,
    type: "userNode",
    parentId: "A",
    extent: "parent",
  },
  {
    id: "3",
    data: {
      name: "Alex Johnson",
      role: "Marketing Manager",
      team: "Marketing",
      email: "alex.johnson@company.com",
    },
    position,
    type: "userNode",
  },
  {
    id: "4",
    data: {
      name: "Sarah Williams",
      role: "Content Writer",
      team: "Marketing",
      email: "sarah.williams@company.com",
    },
    position,
    type: "userNode",
  },
  {
    id: "5",
    data: {
      name: "Michael Brown",
      role: "Social Media Manager",
      team: "Marketing",
      email: "michael.brown@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "6",
    data: {
      name: "Emily Davis",
      role: "Graphic Designer",
      team: "Marketing",
      email: "emily.davis@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "7",
    data: {
      name: "Robert Wilson",
      role: "Sales Manager",
      team: "Sales",
      email: "robert.wilson@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "8",
    data: {
      name: "Lisa Taylor",
      role: "Sales Representative",
      team: "Sales",
      email: "lisa.taylor@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "9",
    data: {
      name: "David Lee",
      role: "Sales Representative",
      team: "Sales",
      email: "david.lee@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "10",
    data: {
      name: "Christopher Martinez",
      role: "Software Development Manager",
      team: "Development",
      email: "christopher.martinez@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "11",
    data: {
      name: "Patricia Garcia",
      role: "Software Developer",
      team: "Development",
      email: "patricia.garcia@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "12",
    data: {
      name: "James Anderson",
      role: "Software Developer",
      team: "Development",
      email: "james.anderson@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "13",
    data: {
      name: "Jennifer Thomas",
      role: "Customer Support Manager",
      team: "Support",
      email: "jennifer.thomas@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "14",
    data: {
      name: "Mark Jackson",
      role: "Customer Support Representative",
      team: "Support",
      email: "mark.jackson@company.com",
    },
    position,

    type: "userNode",
  },
  {
    id: "15",
    data: {
      name: "Linda White",
      role: "Customer Support Representative",
      team: "Support",
      email: "linda.white@company.com",
    },
    position,

    type: "userNode",
  },
];

export const initialEdges: Edge[] = [
  { id: "e12", source: "1", target: "2", type: edgeType, animated: true },
  { id: "e23", source: "2", target: "3", type: edgeType, animated: true },
  { id: "e27", source: "2", target: "7", type: edgeType, animated: true },
  { id: "e210", source: "2", target: "10", type: edgeType, animated: true },
  { id: "e213", source: "2", target: "13", type: edgeType, animated: true },
  { id: "e34", source: "3", target: "4", type: edgeType, animated: true },
  { id: "e35", source: "3", target: "5", type: edgeType, animated: true },
  { id: "e36", source: "3", target: "6", type: edgeType, animated: true },
  { id: "e78", source: "7", target: "8", type: edgeType, animated: true },
  { id: "e79", source: "7", target: "9", type: edgeType, animated: true },
  { id: "e1011", source: "10", target: "11", type: edgeType, animated: true },
  { id: "e1012", source: "10", target: "12", type: edgeType, animated: true },
  { id: "e1314", source: "13", target: "14", type: edgeType, animated: true },
  { id: "e1315", source: "13", target: "15", type: edgeType, animated: true },
];

function generateNodes(inputArray: string[][]): Node<UserData | GroupData>[] {
  if (inputArray.length < 2) {
    return [];
  }

  const headers = inputArray[0];
  const users = inputArray.slice(1).filter((row) => row.length > 0 && row[0]);

  return users.map((row, index) => {
    const data: UserData = {
      name: row[headers.indexOf("Name")],
      role: row[headers.indexOf("Role")],
      team: row[headers.indexOf("Team")],
      email: row[headers.indexOf("Email")],
    };

    return {
      id: String(index + 1),
      type: "userNode",
      data,
      position,
    };
  });
}

function generateEdges(nodes: Node<UserData | GroupData>[]): Edge[] {
  if (nodes.length < 2) {
    return [];
  }

  const headNodeId = "1";
  return nodes.slice(1).map((node, index) => {
    const edgeId = `e${headNodeId}${index + 2}`;
    return {
      id: edgeId,
      source: headNodeId,
      target: node.id,
      type: edgeType,
      animated: true,
    };
  });
}

export function transformArrayToOrgStructure(inputArray: string[][]): {
  nodes: Node<UserData | GroupData>[];
  edges: Edge[];
} {
  const nodes = generateNodes(inputArray);
  const edges = generateEdges(nodes);
  return { nodes, edges };
}

// export function transformArrayToOrgStructure(array: any[][]): {
//   nodes: Node<UserData | GroupData>[];
//   edges: Edge[];
// } {
//   // Extract headers and data
//   const headers = array[0];
//   const data = array
//     .slice(1)
//     .filter((row) => row.some((cell) => cell.trim() !== ""));

//   // Extract unique teams
//   const teams = Array.from(new Set(data.map((row) => row[2])));

//   // Create a mapping from team names to group IDs
//   const teamGroupIdMap = teams.reduce(
//     (acc, team, index) => {
//       acc[team] = `team${index + 1}`;
//       return acc;
//     },
//     {} as { [key: string]: string },
//   );

//   // Create group nodes for each team
//   const groupNodes = teams.map((team, index) => ({
//     id: teamGroupIdMap[team],
//     type: "group",
//     data: { label: team },
//     position: { x: 0, y: 0 },
//     style: {
//       width: 300,
//       height: 300,
//     },
//   }));

//   // Create the top-level group 'A'
//   const topGroup: Node<GroupData> = {
//     id: "A",
//     type: "group",
//     data: { label: null },
//     position: { x: 0, y: 0 },
//     style: {
//       width: 300,
//       height: 300,
//     },
//   };

//   // Create user nodes for each data row
//   const userNodes = data.map((row, index) => ({
//     id: String(index + 1),
//     data: {
//       name: row[0],
//       role: row[1],
//       team: row[2],
//       email: row[3],
//     },
//     position: { x: 0, y: 0 },
//     type: "userNode",
//     parentId: teamGroupIdMap[row[2]],
//     extent: "parent",
//   }));

//   // Create edges connecting team groups to the top-level group 'A'
//   const edges = teams.map((team, index) => ({
//     id: `eAteam${index + 1}`,
//     source: "A",
//     target: teamGroupIdMap[team],
//     type: "smoothstep",
//     animated: true,
//   }));

//   // Combine all nodes
//   const nodes = [topGroup, ...groupNodes, ...userNodes];

//   return { nodes, edges };
// }
