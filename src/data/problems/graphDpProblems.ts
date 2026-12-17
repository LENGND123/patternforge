import type { Problem } from '../../types.ts';
import { buildProblem } from './problemBuilder.ts';

export const GRAPHS_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'number-of-islands',
    title: 'Number of Islands',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 60,
    tags: ['graphs', 'dfs', 'grid'],
    description: 'Given an m x n binary grid of "1" (land) and "0" (water), return the number of islands.',
    whyPattern: 'Flood-filling connected land cells via DFS/BFS marks each island component once in O(m * n).',
    examples: ['Input: grid = [["1","1","0"],["1","1","0"],["0","0","1"]] Output: 2', 'Input: grid = [["1","0"],["0","1"]] Output: 2'],
    hints: ['Hint 1: On seeing "1", increment islands and flood-fill 4 neighbors to "0".', 'Hint 2: Copy or mutate grid safely during DFS.'],
    pseudocode: `count = 0
for r, c: if grid[r][c] == '1': count++; dfs(r, c)
return count`,
    fnName: 'numIslands',
    starterCode: `function numIslands(grid) {
  // TODO: flood-fill connected '1' components
  return 0;
}`,
    solutionCode: `function numIslands(grid) {
  if (!grid.length) return 0;
  const rows = grid.length, cols = grid[0].length;
  const g = grid.map((r) => [...r]);
  const dfs = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] !== '1') return;
    g[r][c] = '0';
    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
  };
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === '1') { count++; dfs(r, c); }
    }
  }
  return count;
}`,
    cases: [
      { args: [[['1', '1', '1', '1', '0'], ['1', '1', '0', '1', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '0', '0', '0']]], display: 'grid = 4x5 (1 island)', expected: 1 },
      { args: [[['1', '1', '0', '0', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '1', '0', '0'], ['0', '0', '0', '1', '1']]], display: 'grid = 4x5 (3 islands)', expected: 3 },
      { args: [[['0', '0'], ['0', '0']]], display: 'grid = all water', expected: 0 },
      { args: [[['1']]], display: 'grid = [["1"]]', expected: 1 },
      { args: [[['1', '0', '1'], ['0', '1', '0'], ['1', '0', '1']]], display: 'grid = checkerboard', expected: 5, hidden: true },
      { args: [[['1', '1'], ['1', '1']]], display: 'grid = 2x2 all land', expected: 1, hidden: true },
    ],
    paramTypes: ['string[][]'],
  }),
  buildProblem({
    id: 'max-area-of-island',
    title: 'Max Area of Island',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 72,
    tags: ['graphs', 'dfs', 'grid'],
    description: 'Given an m x n binary integer grid (1 = land, 0 = water), return the maximum area of an island.',
    whyPattern: 'DFS sums 1 + areas of 4 neighbors for each visited land component.',
    examples: ['Input: grid = [[1,1,0],[1,0,0],[0,0,1]] Output: 3', 'Input: grid = [[0,0,0]] Output: 0'],
    hints: ['Hint 1: Zero out visited cells so they are never counted twice.', 'Hint 2: Track Math.max(best, dfs(r, c)).'],
    pseudocode: `dfs(r,c): if out or 0 return 0; grid[r][c]=0; return 1 + 4 neighbors`,
    fnName: 'maxAreaOfIsland',
    starterCode: `function maxAreaOfIsland(grid) {
  // TODO: return largest connected component of 1s
  return 0;
}`,
    solutionCode: `function maxAreaOfIsland(grid) {
  const rows = grid.length, cols = grid[0].length;
  const g = grid.map((r) => [...r]);
  const dfs = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] === 0) return 0;
    g[r][c] = 0;
    return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1);
  };
  let best = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 1) best = Math.max(best, dfs(r, c));
    }
  }
  return best;
}`,
    cases: [
      { args: [[[1, 1, 0], [1, 0, 0], [0, 0, 1]]], display: 'grid = 3x3', expected: 3 },
      { args: [[[0, 0, 0, 0]]], display: 'grid = [[0,0,0,0]]', expected: 0 },
      { args: [[[1, 1], [1, 1]]], display: 'grid = [[1,1],[1,1]]', expected: 4 },
      { args: [[[0, 1, 0], [1, 1, 1], [0, 1, 0]]], display: 'grid = plus shape', expected: 5 },
      { args: [[[1]]], display: 'grid = [[1]]', expected: 1, hidden: true },
      { args: [[[1, 0, 1], [1, 0, 1]]], display: 'grid = 2x3 split', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'flood-fill',
    title: 'Flood Fill',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'E',
    acceptance: 65,
    tags: ['graphs', 'dfs', 'grid'],
    description: 'Starting at (sr, sc), replace all 4-directionally connected pixels matching the starting color with color.',
    whyPattern: 'Guard against origColor === color to avoid infinite recursion, then DFS over matching neighbors.',
    examples: ['Input: image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2 Output: [[2,2,2],[2,2,0],[2,0,1]]', 'Input: image = [[0,0,0],[0,0,0]], sr = 0, sc = 0, color = 0 Output: [[0,0,0],[0,0,0]]'],
    hints: ['Hint 1: Early return if image[sr][sc] === color.', 'Hint 2: Recurse on 4 neighbors matching origColor.'],
    pseudocode: `orig = image[sr][sc]; if orig == color return image
dfs(r,c): if match orig -> set color, recurse 4 neighbors`,
    fnName: 'floodFill',
    starterCode: `function floodFill(image, sr, sc, color) {
  // TODO: flood-fill connected matching pixels
  return image;
}`,
    solutionCode: `function floodFill(image, sr, sc, color) {
  const img = image.map((r) => [...r]);
  const orig = img[sr][sc];
  if (orig === color) return img;
  const dfs = (r, c) => {
    if (r < 0 || c < 0 || r >= img.length || c >= img[0].length || img[r][c] !== orig) return;
    img[r][c] = color;
    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
  };
  dfs(sr, sc);
  return img;
}`,
    cases: [
      { args: [[[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2], display: 'image = 3x3, sr=1, sc=1, color=2', expected: [[2, 2, 2], [2, 2, 0], [2, 0, 1]] },
      { args: [[[0, 0, 0], [0, 0, 0]], 0, 0, 0], display: 'image = 2x3, color=0', expected: [[0, 0, 0], [0, 0, 0]] },
      { args: [[[0, 0, 0], [0, 1, 1]], 1, 1, 3], display: 'image = 2x3, sr=1, sc=1, color=3', expected: [[0, 0, 0], [0, 3, 3]] },
      { args: [[[5]], 0, 0, 9], display: 'image = [[5]], color=9', expected: [[9]] },
      { args: [[[1, 2], [2, 1]], 0, 0, 4], display: 'image = diagonal', expected: [[4, 2], [2, 1]], hidden: true },
      { args: [[[1, 1], [1, 1]], 0, 1, 7], display: 'image = 2x2 all 1', expected: [[7, 7], [7, 7]], hidden: true },
    ],
  }),
  buildProblem({
    id: 'find-if-path-exists-in-graph',
    title: 'Find if Path Exists in Graph',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'E',
    acceptance: 53,
    tags: ['graphs', 'bfs', 'dfs'],
    description: 'Given n vertices (0..n-1) and undirected edges, return true if there is a valid path from source to destination.',
    whyPattern: 'Building an adjacency list and running BFS/DFS with a visited array checks reachability in O(V + E).',
    examples: ['Input: n = 3, edges = [[0,1],[1,2],[2,0]], source = 0, destination = 2 Output: true', 'Input: n = 6, edges = [[0,1],[0,2],[3,5],[5,4],[4,3]], source = 0, destination = 5 Output: false'],
    hints: ['Hint 1: Handle source === destination early.', 'Hint 2: Track visited nodes to prevent infinite loops.'],
    pseudocode: `build adj list; q = [source], vis[source] = true
while q: u = q.shift(); if u == dest return true; enqueue unvisited neighbors`,
    fnName: 'validPath',
    starterCode: `function validPath(n, edges, source, destination) {
  // TODO: BFS/DFS reachability from source to destination
  return false;
}`,
    solutionCode: `function validPath(n, edges, source, destination) {
  if (source === destination) return true;
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const vis = new Array(n).fill(false);
  vis[source] = true;
  const q = [source];
  for (let head = 0; head < q.length; head++) {
    const u = q[head];
    for (const v of adj[u]) {
      if (v === destination) return true;
      if (!vis[v]) {
        vis[v] = true;
        q.push(v);
      }
    }
  }
  return false;
}`,
    cases: [
      { args: [3, [[0, 1], [1, 2], [2, 0]], 0, 2], display: 'n = 3, source = 0, dest = 2', expected: true },
      { args: [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5], display: 'n = 6, source = 0, dest = 5', expected: false },
      { args: [1, [], 0, 0], display: 'n = 1, source = 0, dest = 0', expected: true },
      { args: [4, [[0, 1], [2, 3]], 0, 3], display: 'n = 4, disconnected', expected: false },
      { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4]], 0, 4], display: 'n = 5, chain', expected: true, hidden: true },
      { args: [2, [], 0, 1], display: 'n = 2, no edges', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'number-of-provinces',
    title: 'Number of Provinces',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 67,
    tags: ['graphs', 'dfs', 'connected-components'],
    description: 'Given an n x n adjacency matrix isConnected, return the total number of connected provinces.',
    whyPattern: 'Each DFS from an unvisited city explores its entire connected province in O(n²).',
    examples: ['Input: isConnected = [[1,1,0],[1,1,0],[0,0,1]] Output: 2', 'Input: isConnected = [[1,0,0],[0,1,0],[0,0,1]] Output: 3'],
    hints: ['Hint 1: Maintain boolean visited[n].', 'Hint 2: For each unvisited city i, increment count and DFS all neighbors j.'],
    pseudocode: `vis = bool[n], count = 0
for i in 0..n-1: if !vis[i]: count++; dfs(i)`,
    fnName: 'findCircleNum',
    starterCode: `function findCircleNum(isConnected) {
  // TODO: count connected components in adjacency matrix
  return 0;
}`,
    solutionCode: `function findCircleNum(isConnected) {
  const n = isConnected.length;
  const vis = new Array(n).fill(false);
  const dfs = (u) => {
    vis[u] = true;
    for (let v = 0; v < n; v++) {
      if (isConnected[u][v] === 1 && !vis[v]) dfs(v);
    }
  };
  let provinces = 0;
  for (let i = 0; i < n; i++) {
    if (!vis[i]) { provinces++; dfs(i); }
  }
  return provinces;
}`,
    cases: [
      { args: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]], display: 'isConnected = 3x3 (2 provinces)', expected: 2 },
      { args: [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], display: 'isConnected = 3x3 (3 provinces)', expected: 3 },
      { args: [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], display: 'isConnected = 1 province', expected: 1 },
      { args: [[[1]]], display: 'isConnected = [[1]]', expected: 1 },
      { args: [[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], display: 'isConnected = 0-2 connected', expected: 2, hidden: true },
      { args: [[[1, 1, 0, 0], [1, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 1]]], display: 'isConnected = 4x4 chain', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'course-schedule',
    title: 'Course Schedule',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 47,
    tags: ['graphs', 'topological-sort'],
    description: 'Given numCourses and prerequisite pairs [course, prereq], return true if you can finish all courses (DAG without cycle).',
    whyPattern: 'Kahn BFS topological sort tracks in-degrees and verifies whether all V nodes can be ordered.',
    examples: ['Input: numCourses = 2, prerequisites = [[1,0]] Output: true', 'Input: numCourses = 2, prerequisites = [[1,0],[0,1]] Output: false'],
    hints: ['Hint 1: Build adj[prereq].push(course) and increment indeg[course].', 'Hint 2: Pop 0-indegree nodes in BFS; return taken === numCourses.'],
    pseudocode: `indeg = zeros(n); build adj
q = nodes with indeg == 0; taken = 0
while q: u=q.pop(); taken++; for v in adj[u]: if --indeg[v]==0 q.push(v)
return taken == n`,
    fnName: 'canFinish',
    starterCode: `function canFinish(numCourses, prerequisites) {
  // TODO: Kahn's topological sort cycle detection
  return false;
}`,
    solutionCode: `function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = new Array(numCourses).fill(0);
  for (const [c, p] of prerequisites) {
    adj[p].push(c);
    indeg[c]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) q.push(i);
  let taken = 0;
  for (let head = 0; head < q.length; head++) {
    const u = q[head];
    taken++;
    for (const v of adj[u]) {
      if (--indeg[v] === 0) q.push(v);
    }
  }
  return taken === numCourses;
}`,
    cases: [
      { args: [2, [[1, 0]]], display: 'numCourses = 2, prereqs = [[1,0]]', expected: true },
      { args: [2, [[1, 0], [0, 1]]], display: 'numCourses = 2, cycle', expected: false },
      { args: [4, [[1, 0], [2, 1], [3, 2]]], display: 'numCourses = 4, linear chain', expected: true },
      { args: [1, []], display: 'numCourses = 1, []', expected: true },
      { args: [3, [[0, 1], [1, 2], [2, 0]]], display: 'numCourses = 3, 3-cycle', expected: false, hidden: true },
      { args: [3, [[1, 0], [2, 0]]], display: 'numCourses = 3, fan-out', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'course-schedule-ii',
    title: 'Course Schedule II',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 51,
    tags: ['graphs', 'topological-sort'],
    description: 'Return a valid ordering of courses to finish all numCourses, or [] if impossible.',
    whyPattern: 'Recording nodes as Kahn BFS pops them yields the topological ordering directly in O(V + E).',
    examples: ['Input: numCourses = 2, prerequisites = [[1,0]] Output: [0,1]', 'Input: numCourses = 2, prerequisites = [[1,0],[0,1]] Output: []'],
    hints: ['Hint 1: Collect popped nodes into order[].', 'Hint 2: Return order.length === numCourses ? order : [].'],
    pseudocode: `run Kahn BFS pushing popped u into order; return order if length == numCourses else []`,
    fnName: 'findOrder',
    starterCode: `function findOrder(numCourses, prerequisites) {
  // TODO: return topological ordering or [] on cycle
  return [];
}`,
    solutionCode: `function findOrder(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = new Array(numCourses).fill(0);
  for (const [c, p] of prerequisites) {
    adj[p].push(c);
    indeg[c]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) q.push(i);
  const order = [];
  for (let head = 0; head < q.length; head++) {
    const u = q[head];
    order.push(u);
    for (const v of adj[u]) {
      if (--indeg[v] === 0) q.push(v);
    }
  }
  return order.length === numCourses ? order : [];
}`,
    cases: [
      { args: [2, [[1, 0]]], display: 'numCourses = 2, prereqs = [[1,0]]', expected: [0, 1] },
      { args: [2, [[1, 0], [0, 1]]], display: 'numCourses = 2, cycle', expected: [] },
      { args: [1, []], display: 'numCourses = 1, []', expected: [0] },
      { args: [3, [[1, 0], [2, 1]]], display: 'numCourses = 3, chain', expected: [0, 1, 2] },
      { args: [4, [[1, 0], [2, 1], [3, 2]]], display: 'numCourses = 4, chain', expected: [0, 1, 2, 3], hidden: true },
      { args: [3, [[0, 1], [1, 2], [2, 0]]], display: 'numCourses = 3, cycle', expected: [], hidden: true },
    ],
  }),
  buildProblem({
    id: 'rotting-oranges',
    title: 'Rotting Oranges',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 55,
    tags: ['graphs', 'multi-source-bfs'],
    description: '0 = empty, 1 = fresh, 2 = rotten. Every minute rotten oranges rot 4-adjacent fresh ones. Return min minutes until none fresh, or -1.',
    whyPattern: 'Multi-source BFS seeds all initially rotten oranges at t=0 so each BFS wave equals one minute.',
    examples: ['Input: grid = [[2,1,1],[1,1,0],[0,1,1]] Output: 4', 'Input: grid = [[2,1,1],[0,1,1],[1,0,1]] Output: -1'],
    hints: ['Hint 1: Count fresh oranges and enqueue all 2s.', 'Hint 2: Decrement fresh as neighbors rot; return fresh === 0 ? mins : -1.'],
    pseudocode: `enqueue all 2s; count fresh
while q and fresh > 0: mins++; rot all 4-neighbors of current wave`,
    fnName: 'orangesRotting',
    starterCode: `function orangesRotting(grid) {
  // TODO: multi-source BFS waves from rotten oranges
  return -1;
}`,
    solutionCode: `function orangesRotting(grid) {
  const rows = grid.length, cols = grid[0].length;
  const g = grid.map((r) => [...r]);
  let q = [], fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) q.push([r, c]);
      else if (g[r][c] === 1) fresh++;
    }
  }
  let mins = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (q.length && fresh > 0) {
    const next = [];
    for (const [r, c] of q) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh--;
          next.push([nr, nc]);
        }
      }
    }
    q = next;
    mins++;
  }
  return fresh === 0 ? mins : -1;
}`,
    cases: [
      { args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], display: 'grid = 3x3 (4 mins)', expected: 4 },
      { args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], display: 'grid = 3x3 (unreachable)', expected: -1 },
      { args: [[[0, 2]]], display: 'grid = [[0,2]]', expected: 0 },
      { args: [[[1]]], display: 'grid = [[1]]', expected: -1 },
      { args: [[[0]]], display: 'grid = [[0]]', expected: 0, hidden: true },
      { args: [[[2, 1, 1, 2]]], display: 'grid = 2 rotten ends', expected: 1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'shortest-path-in-binary-matrix',
    title: 'Shortest Path in Binary Matrix',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 48,
    tags: ['graphs', 'bfs', 'grid'],
    description: 'Find the shortest 8-directional clear path (0 cells) from (0,0) to (n-1,n-1), returning cell count or -1.',
    whyPattern: 'Unweighted shortest path on an 8-connected grid is solved optimally by BFS.',
    examples: ['Input: grid = [[0,1],[1,0]] Output: 2', 'Input: grid = [[0,0,0],[1,1,0],[1,1,0]] Output: 4'],
    hints: ['Hint 1: Check grid[0][0] === 0 && grid[n-1][n-1] === 0.', 'Hint 2: Use 8 direction offsets and mark visited immediately on enqueue.'],
    pseudocode: `if blocked start/end return -1
BFS from (0,0,dist=1) across 8 directions`,
    fnName: 'shortestPathBinaryMatrix',
    starterCode: `function shortestPathBinaryMatrix(grid) {
  // TODO: 8-directional BFS from (0,0) to (n-1,n-1)
  return -1;
}`,
    solutionCode: `function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (grid[0][0] !== 0 || grid[n - 1][n - 1] !== 0) return -1;
  if (n === 1) return 1;
  const g = grid.map((r) => [...r]);
  g[0][0] = 1;
  const q = [[0, 0, 1]];
  for (let head = 0; head < q.length; head++) {
    const [r, c, d] = q[head];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < n && nc < n && g[nr][nc] === 0) {
          if (nr === n - 1 && nc === n - 1) return d + 1;
          g[nr][nc] = 1;
          q.push([nr, nc, d + 1]);
        }
      }
    }
  }
  return -1;
}`,
    cases: [
      { args: [[[0, 1], [1, 0]]], display: 'grid = [[0,1],[1,0]]', expected: 2 },
      { args: [[[0, 0, 0], [1, 1, 0], [1, 1, 0]]], display: 'grid = 3x3', expected: 4 },
      { args: [[[1, 0, 0], [1, 1, 0], [1, 1, 0]]], display: 'grid = blocked start', expected: -1 },
      { args: [[[0]]], display: 'grid = [[0]]', expected: 1 },
      { args: [[[0, 0], [0, 1]]], display: 'grid = blocked end', expected: -1, hidden: true },
      { args: [[[0, 1, 0], [0, 0, 1], [1, 0, 0]]], display: 'grid = 3x3 diagonal', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'is-graph-bipartite',
    title: 'Is Graph Bipartite?',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 56,
    tags: ['graphs', 'bfs', 'coloring'],
    description: 'Given an undirected adjacency list graph, return true if vertices can be 2-colored with no edge sharing a color.',
    whyPattern: 'BFS 2-coloring assigns opposite colors to neighbors across every component and flags odd cycles on conflict.',
    examples: ['Input: graph = [[1,2,3],[0,2],[0,1,3],[0,2]] Output: false', 'Input: graph = [[1,3],[0,2],[1,3],[0,2]] Output: true'],
    hints: ['Hint 1: Track color[n] initialized to 0 (1 and -1 for the two sides).', 'Hint 2: Loop over all nodes 0..n-1 in case graph is disconnected.'],
    pseudocode: `color = zeros(n)
for i in 0..n-1: if color[i] == 0: BFS color alternating 1/-1; return false on conflict`,
    fnName: 'isBipartite',
    starterCode: `function isBipartite(graph) {
  // TODO: 2-color all components via BFS
  return false;
}`,
    solutionCode: `function isBipartite(graph) {
  const n = graph.length;
  const color = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    if (color[i] !== 0) continue;
    color[i] = 1;
    const q = [i];
    for (let head = 0; head < q.length; head++) {
      const u = q[head];
      for (const v of graph[u]) {
        if (color[v] === 0) {
          color[v] = -color[u];
          q.push(v);
        } else if (color[v] === color[u]) {
          return false;
        }
      }
    }
  }
  return true;
}`,
    cases: [
      { args: [[[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]], display: 'graph = 4-clique-like (false)', expected: false },
      { args: [[[1, 3], [0, 2], [1, 3], [0, 2]]], display: 'graph = 4-cycle (true)', expected: true },
      { args: [[[], [2], [1]]], display: 'graph = disconnected', expected: true },
      { args: [[[1, 2], [0, 2], [0, 1]]], display: 'graph = triangle', expected: false },
      { args: [[[]]], display: 'graph = single node', expected: true, hidden: true },
      { args: [[[1], [0], [3], [2]]], display: 'graph = two pairs', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'keys-and-rooms',
    title: 'Keys and Rooms',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 74,
    tags: ['graphs', 'dfs'],
    description: 'Room 0 is unlocked; each room holds keys to other rooms. Return true if you can visit every room.',
    whyPattern: 'Graph reachability DFS starting at room 0 visits every reachable room and checks visitedCount === n.',
    examples: ['Input: rooms = [[1],[2],[3],[]] Output: true', 'Input: rooms = [[1,3],[3,0,1],[2],[0]] Output: false'],
    hints: ['Hint 1: Maintain a visited Set starting with 0.', 'Hint 2: DFS through keys and verify visited.size === rooms.length.'],
    pseudocode: `vis = Set([0]); dfs(0); return vis.size == rooms.length`,
    fnName: 'canVisitAllRooms',
    starterCode: `function canVisitAllRooms(rooms) {
  // TODO: verify all rooms reachable from room 0
  return false;
}`,
    solutionCode: `function canVisitAllRooms(rooms) {
  const vis = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const r = stack.pop();
    for (const key of rooms[r]) {
      if (!vis.has(key)) {
        vis.add(key);
        stack.push(key);
      }
    }
  }
  return vis.size === rooms.length;
}`,
    cases: [
      { args: [[[1], [2], [3], []]], display: 'rooms = [[1],[2],[3],[]]', expected: true },
      { args: [[[1, 3], [3, 0, 1], [2], [0]]], display: 'rooms = unreachable room 2', expected: false },
      { args: [[[]]], display: 'rooms = [[]]', expected: true },
      { args: [[[1, 2], [], []]], display: 'rooms = [[1,2],[],[]]', expected: true },
      { args: [[[], [0]]], display: 'rooms = [[],[0]]', expected: false, hidden: true },
      { args: [[[2], [0], [1]]], display: 'rooms = cycle 0->2->1', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'find-the-town-judge',
    title: 'Find the Town Judge',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'E',
    acceptance: 50,
    tags: ['graphs', 'in-degree'],
    description: 'Trust pairs [a, b] mean a trusts b. The judge trusts nobody and everyone else trusts the judge. Return judge label (1..n) or -1.',
    whyPattern: 'Computing (inDegree - outDegree) finds the unique node with net score n - 1 in O(V + E).',
    examples: ['Input: n = 2, trust = [[1,2]] Output: 2', 'Input: n = 3, trust = [[1,3],[2,3],[3,1]] Output: -1'],
    hints: ['Hint 1: Subtract 1 from trust[0], add 1 to trust[1].', 'Hint 2: Return i in 1..n where score[i] === n - 1.'],
    pseudocode: `score = zeros(n+1)
for [a,b] in trust: score[a]--; score[b]++
return index i in 1..n with score[i] == n - 1, else -1`,
    fnName: 'findJudge',
    starterCode: `function findJudge(n, trust) {
  // TODO: track net trust score (inDegree - outDegree)
  return -1;
}`,
    solutionCode: `function findJudge(n, trust) {
  const score = new Array(n + 1).fill(0);
  for (const [a, b] of trust) {
    score[a]--;
    score[b]++;
  }
  for (let i = 1; i <= n; i++) {
    if (score[i] === n - 1) return i;
  }
  return -1;
}`,
    cases: [
      { args: [2, [[1, 2]]], display: 'n = 2, trust = [[1,2]]', expected: 2 },
      { args: [3, [[1, 3], [2, 3]]], display: 'n = 3, trust = [[1,3],[2,3]]', expected: 3 },
      { args: [3, [[1, 3], [2, 3], [3, 1]]], display: 'n = 3, cycle', expected: -1 },
      { args: [1, []], display: 'n = 1, trust = []', expected: 1 },
      { args: [3, [[1, 2], [2, 3]]], display: 'n = 3, partial', expected: -1, hidden: true },
      { args: [4, [[1, 3], [1, 4], [2, 3], [2, 4], [4, 3]]], display: 'n = 4, judge = 3', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'redundant-connection',
    title: 'Redundant Connection',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 63,
    tags: ['graphs', 'union-find'],
    description: 'Given edges of a tree plus one extra edge (1-indexed nodes 1..n), return the edge that creates the cycle.',
    whyPattern: 'Disjoint Set Union (Union-Find) detects the exact edge whose endpoints already share a connected root.',
    examples: ['Input: edges = [[1,2],[1,3],[2,3]] Output: [2,3]', 'Input: edges = [[1,2],[2,3],[3,4],[1,4],[1,5]] Output: [1,4]'],
    hints: ['Hint 1: Implement find(x) with path compression and union(a, b).', 'Hint 2: Return the first edge where union(u, v) returns false.'],
    pseudocode: `parent = [0..n]
for [u, v] in edges: if !union(u, v) return [u, v]`,
    fnName: 'findRedundantConnection',
    starterCode: `function findRedundantConnection(edges) {
  // TODO: Union-Find cycle edge detection
  return [];
}`,
    solutionCode: `function findRedundantConnection(edges) {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const [u, v] of edges) {
    const ru = find(u), rv = find(v);
    if (ru === rv) return [u, v];
    parent[ru] = rv;
  }
  return [];
}`,
    cases: [
      { args: [[[1, 2], [1, 3], [2, 3]]], display: 'edges = [[1,2],[1,3],[2,3]]', expected: [2, 3] },
      { args: [[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], display: 'edges = 5 edges', expected: [1, 4] },
      { args: [[[1, 2], [2, 3], [1, 3]]], display: 'edges = [[1,2],[2,3],[1,3]]', expected: [1, 3] },
      { args: [[[1, 3], [2, 3], [1, 2]]], display: 'edges = [[1,3],[2,3],[1,2]]', expected: [1, 2] },
      { args: [[[2, 3], [1, 2], [1, 4], [3, 4]]], display: 'edges = 4 edges', expected: [3, 4], hidden: true },
      { args: [[[1, 4], [3, 4], [1, 3], [1, 2]]], display: 'edges = cycle on 1-3-4', expected: [1, 3], hidden: true },
    ],
  }),
  buildProblem({
    id: 'network-delay-time',
    title: 'Network Delay Time',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 55,
    tags: ['graphs', 'dijkstra'],
    description: 'Given directed weighted edges [u, v, w], n nodes (1..n), and source k, return min time for all nodes to receive signal or -1.',
    whyPattern: 'Dijkstra computes shortest paths from source k with non-negative weights; the max distance is the network delay.',
    examples: ['Input: times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2 Output: 2', 'Input: times = [[1,2,1]], n = 2, k = 2 Output: -1'],
    hints: ['Hint 1: Initialize dist[1..n] = Infinity, dist[k] = 0.', 'Hint 2: Relax smallest unvisited node repeatedly or via min-heap.'],
    pseudocode: `dist = Infinity[n+1], dist[k] = 0
repeat n times: pick unvisited min dist u; relax edges (u->v, w)
return max(dist[1..n]) or -1 if Infinity`,
    fnName: 'networkDelayTime',
    starterCode: `function networkDelayTime(times, n, k) {
  // TODO: single-source shortest path (Dijkstra)
  return -1;
}`,
    solutionCode: `function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  const vis = new Array(n + 1).fill(false);
  dist[k] = 0;
  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    for (let i = 1; i <= n; i++) {
      if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
    }
    if (u === -1 || dist[u] === Infinity) break;
    vis[u] = true;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  let ans = 0;
  for (let i = 1; i <= n; i++) {
    if (dist[i] === Infinity) return -1;
    ans = Math.max(ans, dist[i]);
  }
  return ans;
}`,
    cases: [
      { args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], display: 'n = 4, k = 2', expected: 2 },
      { args: [[[1, 2, 1]], 2, 1], display: 'n = 2, k = 1', expected: 1 },
      { args: [[[1, 2, 1]], 2, 2], display: 'n = 2, k = 2', expected: -1 },
      { args: [[[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1], display: 'n = 3, k = 1', expected: 3 },
      { args: [[], 1, 1], display: 'n = 1, k = 1', expected: 0, hidden: true },
      { args: [[[1, 2, 5], [1, 3, 1], [3, 2, 2]], 3, 1], display: 'n = 3 shortcut', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'cheapest-flights-within-k-stops',
    title: 'Cheapest Flights Within K Stops',
    patternId: 'graphs',
    patternName: 'Graphs',
    difficulty: 'M',
    acceptance: 39,
    tags: ['graphs', 'bellman-ford'],
    description: 'Find the cheapest price from src to dst with at most k stops (at most k + 1 flights), or -1.',
    whyPattern: 'Running k + 1 Bellman-Ford relaxation rounds bounds path length strictly to <= k stops.',
    examples: ['Input: n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1 Output: 700', 'Input: n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 0 Output: 500'],
    hints: ['Hint 1: Copy dist array each round so updates do not chain within the same stop.', 'Hint 2: Loop k + 1 iterations over all edges.'],
    pseudocode: `prices = Infinity[n], prices[src] = 0
repeat k + 1 times:
  next = [...prices]
  for [u,v,w]: if prices[u] + w < next[v]: next[v] = prices[u] + w
  prices = next`,
    fnName: 'findCheapestPrice',
    starterCode: `function findCheapestPrice(n, flights, src, dst, k) {
  // TODO: Bellman-Ford bounded to k + 1 relaxations
  return -1;
}`,
    solutionCode: `function findCheapestPrice(n, flights, src, dst, k) {
  let prices = new Array(n).fill(Infinity);
  prices[src] = 0;
  for (let i = 0; i <= k; i++) {
    const next = [...prices];
    for (const [u, v, w] of flights) {
      if (prices[u] !== Infinity && prices[u] + w < next[v]) {
        next[v] = prices[u] + w;
      }
    }
    prices = next;
  }
  return prices[dst] === Infinity ? -1 : prices[dst];
}`,
    cases: [
      { args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], display: 'n = 4, k = 1', expected: 700 },
      { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1], display: 'n = 3, k = 1', expected: 200 },
      { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], display: 'n = 3, k = 0', expected: 500 },
      { args: [2, [[0, 1, 50]], 1, 0, 1], display: 'unreachable', expected: -1 },
      { args: [3, [[0, 1, 2], [1, 2, 2]], 0, 2, 0], display: '0 stops impossible', expected: -1, hidden: true },
      { args: [3, [[0, 1, 2], [1, 2, 2]], 0, 2, 1], display: '1 stop possible', expected: 4, hidden: true },
    ],
  }),
];

export const DP_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'E',
    acceptance: 53,
    tags: ['dp', 'fibonacci'],
    description: 'It takes n steps to reach the top. Each time you can climb 1 or 2 steps. Return the number of distinct ways.',
    whyPattern: 'Overlapping subproblems ways(n) = ways(n-1) + ways(n-2) compute in O(n) time and O(1) space.',
    examples: ['Input: n = 2 Output: 2', 'Input: n = 3 Output: 3'],
    hints: ['Hint 1: Base cases: 1 -> 1, 2 -> 2.', 'Hint 2: Keep only the last two counts.'],
    pseudocode: `if n <= 2 return n; a=1, b=2; loop 3..n: [a, b] = [b, a+b]; return b`,
    fnName: 'climbStairs',
    starterCode: `function climbStairs(n) {
  // TODO: bottom-up DP transition
  return 0;
}`,
    solutionCode: `function climbStairs(n) {
  if (n <= 2) return n;
  let a = 1, b = 2;
  for (let i = 3; i <= n; i++) {
    const next = a + b;
    a = b;
    b = next;
  }
  return b;
}`,
    cases: [
      { args: [2], display: 'n = 2', expected: 2 },
      { args: [3], display: 'n = 3', expected: 3 },
      { args: [5], display: 'n = 5', expected: 8 },
      { args: [1], display: 'n = 1', expected: 1 },
      { args: [6], display: 'n = 6', expected: 13, hidden: true },
      { args: [10], display: 'n = 10', expected: 89, hidden: true },
    ],
  }),
  buildProblem({
    id: 'min-cost-climbing-stairs',
    title: 'Min Cost Climbing Stairs',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'E',
    acceptance: 66,
    tags: ['dp', '1d-dp'],
    description: 'Start at index 0 or 1; paying cost[i] lets you climb 1 or 2 steps. Return min cost to reach beyond the last index.',
    whyPattern: 'dp[i] = cost[i] + min(dp[i-1], dp[i-2]) compresses to two state variables.',
    examples: ['Input: cost = [10,15,20] Output: 15', 'Input: cost = [1,100,1,1,1,100,1,1,100,1] Output: 6'],
    hints: ['Hint 1: Track a = 0, b = 0 for min cost to reach step i-2 and i-1.', 'Hint 2: At step i, next = min(b + cost[i-1], a + cost[i-2]).'],
    pseudocode: `a=0, b=0
for i in 2..n: next = min(b + cost[i-1], a + cost[i-2]); a=b; b=next
return b`,
    fnName: 'minCostClimbingStairs',
    starterCode: `function minCostClimbingStairs(cost) {
  // TODO: O(1)-space bottom-up DP
  return 0;
}`,
    solutionCode: `function minCostClimbingStairs(cost) {
  let a = 0, b = 0;
  for (let i = 2; i <= cost.length; i++) {
    const next = Math.min(b + cost[i - 1], a + cost[i - 2]);
    a = b;
    b = next;
  }
  return b;
}`,
    cases: [
      { args: [[10, 15, 20]], display: 'cost = [10,15,20]', expected: 15 },
      { args: [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], display: 'cost = 10 items', expected: 6 },
      { args: [[0, 0]], display: 'cost = [0,0]', expected: 0 },
      { args: [[5, 10]], display: 'cost = [5,10]', expected: 5 },
      { args: [[1, 2, 3, 4]], display: 'cost = [1,2,3,4]', expected: 4, hidden: true },
      { args: [[10, 1, 10]], display: 'cost = [10,1,10]', expected: 1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'house-robber',
    title: 'House Robber',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 51,
    tags: ['dp', '1d-dp'],
    description: 'Adjacent houses cannot both be robbed. Given nums[i] money in each house, return the maximum amount you can rob.',
    whyPattern: 'At each house choose max(skip = prev1, rob = prev2 + nums[i]) to resolve dependencies in O(n).',
    examples: ['Input: nums = [1,2,3,1] Output: 4', 'Input: nums = [2,7,9,3,1] Output: 12'],
    hints: ['Hint 1: Maintain rob1 (2 ago) and rob2 (1 ago).', 'Hint 2: Transition: best = Math.max(rob2, rob1 + x).'],
    pseudocode: `rob1=0, rob2=0
for x in nums: temp = max(rob2, rob1 + x); rob1=rob2; rob2=temp
return rob2`,
    fnName: 'rob',
    starterCode: `function rob(nums) {
  // TODO: choose max(skip, rob + prev2)
  return 0;
}`,
    solutionCode: `function rob(nums) {
  let rob1 = 0, rob2 = 0;
  for (const x of nums) {
    const temp = Math.max(rob2, rob1 + x);
    rob1 = rob2;
    rob2 = temp;
  }
  return rob2;
}`,
    cases: [
      { args: [[1, 2, 3, 1]], display: 'nums = [1,2,3,1]', expected: 4 },
      { args: [[2, 7, 9, 3, 1]], display: 'nums = [2,7,9,3,1]', expected: 12 },
      { args: [[5]], display: 'nums = [5]', expected: 5 },
      { args: [[2, 1, 1, 2]], display: 'nums = [2,1,1,2]', expected: 4 },
      { args: [[0, 0, 0]], display: 'nums = [0,0,0]', expected: 0, hidden: true },
      { args: [[10, 2, 3, 20]], display: 'nums = [10,2,3,20]', expected: 30, hidden: true },
    ],
  }),
  buildProblem({
    id: 'house-robber-ii',
    title: 'House Robber II',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 42,
    tags: ['dp', 'circular'],
    description: 'Houses are arranged in a circle (first and last are adjacent). Return the maximum amount you can rob.',
    whyPattern: 'Breaking the circle by running linear House Robber on [0..n-2] and [1..n-1] avoids first+last conflict.',
    examples: ['Input: nums = [2,3,2] Output: 3', 'Input: nums = [1,2,3,1] Output: 4'],
    hints: ['Hint 1: Handle nums.length === 1 separately.', 'Hint 2: Return max(robLinear(0..n-2), robLinear(1..n-1)).'],
    pseudocode: `if n == 1 return nums[0]
return max(robRange(0, n-2), robRange(1, n-1))`,
    fnName: 'robCircle',
    starterCode: `function robCircle(nums) {
  // TODO: break circular dependency into two linear subproblems
  return 0;
}`,
    solutionCode: `function robCircle(nums) {
  if (nums.length === 1) return nums[0];
  const solve = (l, r) => {
    let a = 0, b = 0;
    for (let i = l; i <= r; i++) {
      const next = Math.max(b, a + nums[i]);
      a = b; b = next;
    }
    return b;
  };
  return Math.max(solve(0, nums.length - 2), solve(1, nums.length - 1));
}`,
    cases: [
      { args: [[2, 3, 2]], display: 'nums = [2,3,2]', expected: 3 },
      { args: [[1, 2, 3, 1]], display: 'nums = [1,2,3,1]', expected: 4 },
      { args: [[1, 2, 3]], display: 'nums = [1,2,3]', expected: 3 },
      { args: [[5]], display: 'nums = [5]', expected: 5 },
      { args: [[1, 3, 1, 3, 100]], display: 'nums = [1,3,1,3,100]', expected: 103, hidden: true },
      { args: [[200, 3, 140, 20, 10]], display: 'nums = [200,3,140,20,10]', expected: 340, hidden: true },
    ],
  }),
  buildProblem({
    id: 'coin-change',
    title: 'Coin Change',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 45,
    tags: ['dp', 'unbounded-knapsack'],
    description: 'Given coin denominations and target amount, return the fewest coins needed to make amount, or -1.',
    whyPattern: 'Bottom-up unbounded knapsack builds dp[a] = min(dp[a], 1 + dp[a - coin]) for every amount 1..amount.',
    examples: ['Input: coins = [1,2,5], amount = 11 Output: 3', 'Input: coins = [2], amount = 3 Output: -1'],
    hints: ['Hint 1: Initialize dp[0] = 0 and dp[1..amount] = amount + 1.', 'Hint 2: For each coin, update dp[a] for a = coin..amount.'],
    pseudocode: `dp = fill(amount + 1, amount + 1); dp[0] = 0
for a in 1..amount: for c in coins: if a >= c: dp[a] = min(dp[a], 1 + dp[a - c])
return dp[amount] > amount ? -1 : dp[amount]`,
    fnName: 'coinChange',
    starterCode: `function coinChange(coins, amount) {
  // TODO: bottom-up min coins for 0..amount
  return -1;
}`,
    solutionCode: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a >= c) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}`,
    cases: [
      { args: [[1, 2, 5], 11], display: 'coins = [1,2,5], amount = 11', expected: 3 },
      { args: [[2], 3], display: 'coins = [2], amount = 3', expected: -1 },
      { args: [[1], 0], display: 'coins = [1], amount = 0', expected: 0 },
      { args: [[1, 3, 4], 6], display: 'coins = [1,3,4], amount = 6', expected: 2 },
      { args: [[2, 5, 10], 1], display: 'coins = [2,5,10], amount = 1', expected: -1, hidden: true },
      { args: [[1, 5, 10, 25], 30], display: 'coins = [1,5,10,25], amount = 30', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'coin-change-ii',
    title: 'Coin Change II',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 64,
    tags: ['dp', 'combinations'],
    description: 'Return the number of combinations that make up amount using unlimited copies of coins.',
    whyPattern: 'Looping coins on the outer loop and amounts on the inner loop counts unique combinations (not permutations).',
    examples: ['Input: amount = 5, coins = [1,2,5] Output: 4', 'Input: amount = 3, coins = [2] Output: 0'],
    hints: ['Hint 1: Put coin loop OUTSIDE the amount loop.', 'Hint 2: dp[a] += dp[a - coin].'],
    pseudocode: `dp = zeros(amount + 1); dp[0] = 1
for c in coins: for a in c..amount: dp[a] += dp[a - c]
return dp[amount]`,
    fnName: 'change',
    starterCode: `function change(amount, coins) {
  // TODO: count coin combinations (outer coin loop)
  return 0;
}`,
    solutionCode: `function change(amount, coins) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (const c of coins) {
    for (let a = c; a <= amount; a++) {
      dp[a] += dp[a - c];
    }
  }
  return dp[amount];
}`,
    cases: [
      { args: [5, [1, 2, 5]], display: 'amount = 5, coins = [1,2,5]', expected: 4 },
      { args: [3, [2]], display: 'amount = 3, coins = [2]', expected: 0 },
      { args: [10, [10]], display: 'amount = 10, coins = [10]', expected: 1 },
      { args: [0, [1, 2]], display: 'amount = 0, coins = [1,2]', expected: 1 },
      { args: [4, [1, 2]], display: 'amount = 4, coins = [1,2]', expected: 3, hidden: true },
      { args: [6, [1, 2, 3]], display: 'amount = 6, coins = [1,2,3]', expected: 7, hidden: true },
    ],
  }),
  buildProblem({
    id: 'longest-increasing-subsequence',
    title: 'Longest Increasing Subsequence',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 56,
    tags: ['dp', 'binary-search', 'subsequence'],
    description: 'Given an integer array nums, return the length of the longest strictly increasing subsequence.',
    whyPattern: 'Maintaining minimal tail values per subsequence length via patience sorting + binary search runs in O(n log n).',
    examples: ['Input: nums = [10,9,2,5,3,7,101,18] Output: 4', 'Input: nums = [0,1,0,3,2,3] Output: 4'],
    hints: ['Hint 1: Maintain tails[] where tails[k] is smallest tail of LIS length k+1.', 'Hint 2: Binary search lower bound for each num in tails[].'],
    pseudocode: `tails = []
for x in nums: idx = lowerBound(tails, x); tails[idx] = x
return tails.length`,
    fnName: 'lengthOfLIS',
    starterCode: `function lengthOfLIS(nums) {
  // TODO: O(n log n) patience sorting or O(n^2) DP
  return 0;
}`,
    solutionCode: `function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
  }
  return tails.length;
}`,
    cases: [
      { args: [[10, 9, 2, 5, 3, 7, 101, 18]], display: 'nums = [10,9,2,5,3,7,101,18]', expected: 4 },
      { args: [[0, 1, 0, 3, 2, 3]], display: 'nums = [0,1,0,3,2,3]', expected: 4 },
      { args: [[7, 7, 7, 7]], display: 'nums = [7,7,7,7]', expected: 1 },
      { args: [[1]], display: 'nums = [1]', expected: 1 },
      { args: [[1, 2, 3, 4]], display: 'nums = [1,2,3,4]', expected: 4, hidden: true },
      { args: [[4, 10, 4, 3, 8, 9]], display: 'nums = [4,10,4,3,8,9]', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'longest-common-subsequence',
    title: 'Longest Common Subsequence',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 58,
    tags: ['dp', '2d-dp', 'string'],
    description: 'Given two strings text1 and text2, return the length of their longest common subsequence.',
    whyPattern: '2D DP table compares prefixes text1[0..i) and text2[0..j), taking 1 + diag on match or max(up, left).',
    examples: ['Input: text1 = "abcde", text2 = "ace" Output: 3', 'Input: text1 = "abc", text2 = "def" Output: 0'],
    hints: ['Hint 1: If text1[i-1] === text2[j-1], dp[i][j] = 1 + dp[i-1][j-1].', 'Hint 2: Otherwise dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]).'],
    pseudocode: `dp = (m+1)x(n+1) zeros
for i, j: if s1[i-1]==s2[j-1] dp[i][j]=1+dp[i-1][j-1] else max(dp[i-1][j], dp[i][j-1])`,
    fnName: 'longestCommonSubsequence',
    starterCode: `function longestCommonSubsequence(text1, text2) {
  // TODO: 2D DP grid over both string prefixes
  return 0;
}`,
    solutionCode: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        text1[i - 1] === text2[j - 1]
          ? 1 + dp[i - 1][j - 1]
          : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}`,
    cases: [
      { args: ['abcde', 'ace'], display: 'text1 = "abcde", text2 = "ace"', expected: 3 },
      { args: ['abc', 'abc'], display: 'text1 = "abc", text2 = "abc"', expected: 3 },
      { args: ['abc', 'def'], display: 'text1 = "abc", text2 = "def"', expected: 0 },
      { args: ['bl', 'yby'], display: 'text1 = "bl", text2 = "yby"', expected: 1 },
      { args: ['oxcpqrsvwf', 'shmtulqrypy'], display: 'text1, text2 long', expected: 2, hidden: true },
      { args: ['a', 'a'], display: 'text1 = "a", text2 = "a"', expected: 1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'unique-paths',
    title: 'Unique Paths',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 65,
    tags: ['dp', 'grid-dp'],
    description: 'A robot starts at top-left of an m x n grid and moves only right or down. Return total unique paths to bottom-right.',
    whyPattern: 'Ways to reach cell (r, c) equals ways(r-1, c) + ways(r, c-1), compressed to a 1D row.',
    examples: ['Input: m = 3, n = 7 Output: 28', 'Input: m = 3, n = 2 Output: 3'],
    hints: ['Hint 1: First row and first column all have 1 path.', 'Hint 2: In 1D DP, dp[c] += dp[c - 1].'],
    pseudocode: `dp = ones(n); repeat m-1 times: for c in 1..n-1: dp[c] += dp[c-1]; return dp[n-1]`,
    fnName: 'uniquePaths',
    starterCode: `function uniquePaths(m, n) {
  // TODO: 1D DP row accumulation
  return 0;
}`,
    solutionCode: `function uniquePaths(m, n) {
  const dp = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[c] += dp[c - 1];
    }
  }
  return dp[n - 1];
}`,
    cases: [
      { args: [3, 7], display: 'm = 3, n = 7', expected: 28 },
      { args: [3, 2], display: 'm = 3, n = 2', expected: 3 },
      { args: [1, 1], display: 'm = 1, n = 1', expected: 1 },
      { args: [3, 3], display: 'm = 3, n = 3', expected: 6 },
      { args: [1, 10], display: 'm = 1, n = 10', expected: 1, hidden: true },
      { args: [4, 4], display: 'm = 4, n = 4', expected: 20, hidden: true },
    ],
  }),
  buildProblem({
    id: 'word-break',
    title: 'Word Break',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 47,
    tags: ['dp', 'string', 'hash-set'],
    description: 'Return true if string s can be segmented into a space-separated sequence of one or more dictionary words.',
    whyPattern: 'dp[i] is true if any split j < i has dp[j] === true and s.slice(j, i) in wordSet.',
    examples: ['Input: s = "leetcode", wordDict = ["leet","code"] Output: true', 'Input: s = "catsandog", wordDict = ["cats","dog","sand","and","cat"] Output: false'],
    hints: ['Hint 1: Convert wordDict into a Set.', 'Hint 2: Seed dp[0] = true and test substrings ending at i.'],
    pseudocode: `dict = Set(wordDict); dp = bool[n+1]; dp[0] = true
for i in 1..n: for j in 0..i-1: if dp[j] and dict.has(s[j..i]): dp[i]=true; break`,
    fnName: 'wordBreak',
    starterCode: `function wordBreak(s, wordDict) {
  // TODO: bottom-up prefix segmentation DP
  return false;
}`,
    solutionCode: `function wordBreak(s, wordDict) {
  const dict = new Set(wordDict);
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && dict.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}`,
    cases: [
      { args: ['leetcode', ['leet', 'code']], display: 's = "leetcode", dict = ["leet","code"]', expected: true },
      { args: ['applepenapple', ['apple', 'pen']], display: 's = "applepenapple", dict = ["apple","pen"]', expected: true },
      { args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], display: 's = "catsandog"', expected: false },
      { args: ['a', ['b']], display: 's = "a", dict = ["b"]', expected: false },
      { args: ['cars', ['car', 'ca', 'rs']], display: 's = "cars", dict = ["car","ca","rs"]', expected: true, hidden: true },
      { args: ['ab', ['a', 'b']], display: 's = "ab", dict = ["a","b"]', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'partition-equal-subset-sum',
    title: 'Partition Equal Subset Sum',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 47,
    tags: ['dp', '01-knapsack'],
    description: 'Return true if nums can be partitioned into two subsets with equal sum.',
    whyPattern: '0/1 Knapsack checks whether any subset sums to totalSum / 2 using backwards 1D DP.',
    examples: ['Input: nums = [1,5,11,5] Output: true', 'Input: nums = [1,2,3,5] Output: false'],
    hints: ['Hint 1: If totalSum is odd, return false immediately.', 'Hint 2: Iterate target sum backwards from half down to num.'],
    pseudocode: `total = sum(nums); if total % 2 return false; target = total / 2
dp = bool[target+1]; dp[0] = true
for x in nums: for s in target..x: dp[s] ||= dp[s - x]`,
    fnName: 'canPartition',
    starterCode: `function canPartition(nums) {
  // TODO: 0/1 knapsack subset sum for total / 2
  return false;
}`,
    solutionCode: `function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;
  for (const x of nums) {
    for (let s = target; s >= x; s--) {
      if (dp[s - x]) dp[s] = true;
    }
  }
  return dp[target];
}`,
    cases: [
      { args: [[1, 5, 11, 5]], display: 'nums = [1,5,11,5]', expected: true },
      { args: [[1, 2, 3, 5]], display: 'nums = [1,2,3,5]', expected: false },
      { args: [[2, 2, 1, 1]], display: 'nums = [2,2,1,1]', expected: true },
      { args: [[1]], display: 'nums = [1]', expected: false },
      { args: [[3, 3, 3, 4, 5]], display: 'nums = [3,3,3,4,5]', expected: true, hidden: true },
      { args: [[1, 2, 5]], display: 'nums = [1,2,5]', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'decode-ways',
    title: 'Decode Ways',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 35,
    tags: ['dp', 'string'],
    description: 'Messages of digits 1..26 map to A..Z. Return total ways to decode digit string s.',
    whyPattern: 'Each index combines valid 1-digit (1..9) and 2-digit (10..26) transitions from dp[i-1] and dp[i-2].',
    examples: ['Input: s = "12" Output: 2', 'Input: s = "226" Output: 3'],
    hints: ['Hint 1: Leading "0" has 0 decodings.', 'Hint 2: Add dp[i-1] if s[i-1] != "0", plus dp[i-2] if two-digit value is in [10..26].'],
    pseudocode: `if s[0] == '0' return 0
dp = zeros(n+1); dp[0]=1; dp[1]=1
for i in 2..n: add dp[i-1] if valid 1-digit, add dp[i-2] if 10 <= two <= 26`,
    fnName: 'numDecodings',
    starterCode: `function numDecodings(s) {
  // TODO: 1-digit and 2-digit DP transitions
  return 0;
}`,
    solutionCode: `function numDecodings(s) {
  if (!s.length || s[0] === '0') return 0;
  const n = s.length;
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i <= n; i++) {
    if (s[i - 1] !== '0') dp[i] += dp[i - 1];
    const two = Number(s.slice(i - 2, i));
    if (two >= 10 && two <= 26) dp[i] += dp[i - 2];
  }
  return dp[n];
}`,
    cases: [
      { args: ['12'], display: 's = "12"', expected: 2 },
      { args: ['226'], display: 's = "226"', expected: 3 },
      { args: ['06'], display: 's = "06"', expected: 0 },
      { args: ['10'], display: 's = "10"', expected: 1 },
      { args: ['27'], display: 's = "27"', expected: 1, hidden: true },
      { args: ['11106'], display: 's = "11106"', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'edit-distance',
    title: 'Edit Distance',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 57,
    tags: ['dp', '2d-dp', 'string'],
    description: 'Return the minimum number of insert, delete, or replace operations required to convert word1 to word2.',
    whyPattern: '2D DP compares prefixes and chooses min(insert, delete, replace) when characters differ.',
    examples: ['Input: word1 = "horse", word2 = "ros" Output: 3', 'Input: word1 = "intention", word2 = "execution" Output: 5'],
    hints: ['Hint 1: Initialize row 0 as 0..n and col 0 as 0..m.', 'Hint 2: If match, take dp[i-1][j-1]; else 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]).'],
    pseudocode: `dp = (m+1)x(n+1)
for i, j: match -> dp[i-1][j-1]; else 1 + min(del, ins, rep)`,
    fnName: 'minDistance',
    starterCode: `function minDistance(word1, word2) {
  // TODO: Levenshtein edit distance via 2D DP
  return 0;
}`,
    solutionCode: `function minDistance(word1, word2) {
  const m = word1.length, n = word2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (word1[i - 1] === word2[j - 1]) dp[i][j] = dp[i - 1][j - 1];
      else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}`,
    cases: [
      { args: ['horse', 'ros'], display: 'word1 = "horse", word2 = "ros"', expected: 3 },
      { args: ['intention', 'execution'], display: 'word1 = "intention", word2 = "execution"', expected: 5 },
      { args: ['', 'abc'], display: 'word1 = "", word2 = "abc"', expected: 3 },
      { args: ['abc', 'abc'], display: 'word1 = "abc", word2 = "abc"', expected: 0 },
      { args: ['a', 'b'], display: 'word1 = "a", word2 = "b"', expected: 1, hidden: true },
      { args: ['kitten', 'sitting'], display: 'word1 = "kitten", word2 = "sitting"', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'target-sum',
    title: 'Target Sum',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 48,
    tags: ['dp', 'subset-sum'],
    description: 'Assign + or - before every integer in nums. Return the number of expressions that evaluate to target.',
    whyPattern: 'Assigning +P and -N satisfies P - N = target and P + N = sum, reducing to counting subsets summing to (sum + target) / 2.',
    examples: ['Input: nums = [1,1,1,1,1], target = 3 Output: 5', 'Input: nums = [1], target = 1 Output: 1'],
    hints: ['Hint 1: Subset sum target is (sum + target) / 2.', 'Hint 2: If sum < |target| or (sum + target) is odd, return 0.'],
    pseudocode: `total = sum(nums)
if abs(target) > total or (total + target) % 2 return 0
sub = (total + target) / 2; count subsets summing to sub`,
    fnName: 'findTargetSumWays',
    starterCode: `function findTargetSumWays(nums, target) {
  // TODO: count subsets with sum = (total + target) / 2
  return 0;
}`,
    solutionCode: `function findTargetSumWays(nums, target) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (Math.abs(target) > total || (total + target) % 2 !== 0) return 0;
  const sub = (total + target) / 2;
  const dp = new Array(sub + 1).fill(0);
  dp[0] = 1;
  for (const x of nums) {
    for (let s = sub; s >= x; s--) {
      dp[s] += dp[s - x];
    }
  }
  return dp[sub];
}`,
    cases: [
      { args: [[1, 1, 1, 1, 1], 3], display: 'nums = [1,1,1,1,1], target = 3', expected: 5 },
      { args: [[1], 1], display: 'nums = [1], target = 1', expected: 1 },
      { args: [[1], 2], display: 'nums = [1], target = 2', expected: 0 },
      { args: [[0, 0, 0, 1], 1], display: 'nums = [0,0,0,1], target = 1', expected: 8 },
      { args: [[1, 2, 1], 0], display: 'nums = [1,2,1], target = 0', expected: 2, hidden: true },
      { args: [[2, 1], 1], display: 'nums = [2,1], target = 1', expected: 1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'minimum-path-sum',
    title: 'Minimum Path Sum',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'M',
    acceptance: 65,
    tags: ['dp', 'grid-dp'],
    description: 'Given an m x n grid of non-negative numbers, find a path from top-left to bottom-right minimizing the sum (moving down or right).',
    whyPattern: 'dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1]) solves shortest grid path in O(m * n).',
    examples: ['Input: grid = [[1,3,1],[1,5,1],[4,2,1]] Output: 7', 'Input: grid = [[1,2,3],[4,5,6]] Output: 12'],
    hints: ['Hint 1: Accumulate row 0 and col 0 first.', 'Hint 2: Transition inner cells via Math.min(top, left).'],
    pseudocode: `dp = copy(grid); fill row 0 and col 0 prefix sums
for r>=1, c>=1: dp[r][c] += min(dp[r-1][c], dp[r][c-1])`,
    fnName: 'minPathSum',
    starterCode: `function minPathSum(grid) {
  // TODO: bottom-up grid minimum path sum
  return 0;
}`,
    solutionCode: `function minPathSum(grid) {
  const m = grid.length, n = grid[0].length;
  const dp = grid.map((r) => [...r]);
  for (let c = 1; c < n; c++) dp[0][c] += dp[0][c - 1];
  for (let r = 1; r < m; r++) dp[r][0] += dp[r - 1][0];
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[r][c] += Math.min(dp[r - 1][c], dp[r][c - 1]);
    }
  }
  return dp[m - 1][n - 1];
}`,
    cases: [
      { args: [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], display: 'grid = [[1,3,1],[1,5,1],[4,2,1]]', expected: 7 },
      { args: [[[1, 2, 3], [4, 5, 6]]], display: 'grid = [[1,2,3],[4,5,6]]', expected: 12 },
      { args: [[[5]]], display: 'grid = [[5]]', expected: 5 },
      { args: [[[1, 2], [1, 1]]], display: 'grid = [[1,2],[1,1]]', expected: 3 },
      { args: [[[0, 0], [0, 0]]], display: 'grid = [[0,0],[0,0]]', expected: 0, hidden: true },
      { args: [[[1, 4, 2], [1, 1, 1]]], display: 'grid = [[1,4,2],[1,1,1]]', expected: 4, hidden: true },
    ],
  }),
];
