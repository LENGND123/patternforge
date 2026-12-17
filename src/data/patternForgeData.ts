import type { ChatMessage, LeaderboardEntry, PatternNode, Problem } from '../types.ts';
import { ARRAYS_PROBLEMS, HASHING_PROBLEMS } from './problems/foundationProblems.ts';
import { DP_PROBLEMS, GRAPHS_PROBLEMS } from './problems/graphDpProblems.ts';
import {
  LINKED_LIST_PROBLEMS,
  STACK_PROBLEMS,
  TREES_PROBLEMS,
} from './problems/linearTreeProblems.ts';
import {
  BINARY_SEARCH_PROBLEMS,
  SLIDING_WINDOW_PROBLEMS,
  TWO_POINTERS_PROBLEMS,
} from './problems/pointerWindowSearch.ts';

export const PATTERN_NODES: PatternNode[] = [
  {
    id: 'arrays',
    code: 'AR',
    name: 'Arrays',
    numberLabel: 'PATTERN 01 · ARRAYS',
    subtitle: 'Traversal, prefix sums, aur in-place swaps. Sabse pehli neev yahi se banti hai.',
    subtitleEn: 'Linear scans, prefix sums, intervals, and in-place swaps. Your core algorithmic foundation.',
    status: 'done',
    prerequisites: [],
    totalProblems: ARRAYS_PROBLEMS.length,
    solvedCount: ARRAYS_PROBLEMS.filter((p) => p.status === 'solved').length,
    hintsUsed: 2,
    totalHints: 10,
    timeTodayMin: 18,
    focusTip: 'Prefix sum array bana ke O(1) mein subarray sum nikalna seekho — nested loops ki zaroorat khatam.',
    focusTipEn: 'Build a prefix sum array to answer range queries in O(1) — eliminating nested O(n²) loops.',
    guideSummary: 'Linear scan aur prefix accumulation se O(n²) brute-force ko O(n) mein convert karo.',
    guideSummaryEn: 'Turn O(n²) brute-force scans into O(n) solutions via prefix accumulation and running state.',
    guideSteps: [
      'Prefix array `pref[i]` mein index 0..i-1 ka running sum store karo.',
      'Kisi bhi range `[l, r]` ka sum `pref[r + 1] - pref[l]` se instant milta hai.',
      'In-place problems mein write pointer aur read pointer alag rakho.',
    ],
    guideStepsEn: [
      'Store running sums up to index i-1 inside `pref[i]`.',
      'Compute any subarray sum `[l, r]` in O(1) via `pref[r + 1] - pref[l]`.',
      'Keep separate read and write cursors for in-place compaction.',
    ],
    templateCode: `function buildPrefixSum(nums) {
  const pref = new Array(nums.length + 1).fill(0);
  for (let i = 0; i < nums.length; i++) {
    pref[i + 1] = pref[i] + nums[i];
  }
  return pref;
}`,
    visual: {
      title: "Kadane's Max Subarray Walk",
      items: ['-2', '1', '-3', '4', '-1', '2', '1', '-5'],
      steps: [
        { left: 0, right: 0, stateLabel: 'cur = -2 · best = -2', caption: 'Start at index 0 with cur = -2.' },
        { left: 1, right: 1, stateLabel: 'cur = 1 · best = 1', caption: '1 > -2 + 1, so restart subarray at index 1.' },
        { left: 3, right: 3, stateLabel: 'cur = 4 · best = 4', caption: '4 beats extending negative sum; start fresh at 4.' },
        { left: 3, right: 5, stateLabel: 'cur = 5 · best = 5', caption: 'Extend [4, -1, 2] -> sum = 5.' },
        { left: 3, right: 6, stateLabel: 'cur = 6 · best = 6', caption: 'Include 1 -> max subarray [4, -1, 2, 1] = 6.' },
      ],
    },
    cx: 266,
    cy: 50,
    labelSide: 'right',
  },
  {
    id: 'hashing',
    code: 'HS',
    name: 'Hashing',
    numberLabel: 'PATTERN 02 · HASHING',
    subtitle: 'Map aur Set se O(1) lookup. Complement dhoondhna ho ya frequency count karna ho.',
    subtitleEn: 'Constant-time complement lookups and frequency maps using HashMap and HashSet.',
    status: 'done',
    prerequisites: ['arrays'],
    totalProblems: HASHING_PROBLEMS.length,
    solvedCount: HASHING_PROBLEMS.filter((p) => p.status === 'solved').length,
    hintsUsed: 3,
    totalHints: 10,
    timeTodayMin: 14,
    focusTip: 'Har baar array scan karne se pehle socho: kya main `seen` Map mein complement O(1) mein lookup kar sakta hoon?',
    focusTipEn: 'Before writing nested loops, ask: can a `seen` HashMap answer complement lookups in O(1)?',
    guideSummary: 'HashMap aur HashSet se membership check aur frequency counting ko constant time mein lao.',
    guideSummaryEn: 'Compress membership checks and frequency counting from O(n) scans down to O(1) lookups.',
    guideSteps: [
      'Key-value pair decide karo: value -> index ya element -> frequency.',
      'Check pehle karo, insert baad mein — taaki same element khud se match na ho.',
      'Grouping problems mein canonical key (jaise sorted string) use karo.',
    ],
    guideStepsEn: [
      'Pick your mapping carefully: value -> index or token -> frequency.',
      'Check for the complement before inserting so an element never matches itself.',
      'Use a canonical signature (e.g., sorted string) for grouping problems.',
    ],
    templateCode: `function twoSumPattern(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    visual: {
      title: 'Two Sum Complement Lookup (target = 9)',
      items: ['2', '7', '11', '15'],
      steps: [
        { left: 0, right: 0, stateLabel: 'need = 7 · seen = {2:0}', caption: '7 not in Map yet; store 2 -> index 0.' },
        { left: 0, right: 1, stateLabel: 'need = 2 · FOUND at 0!', caption: 'Complement 2 is in Map -> return [0, 1] in O(1).' },
      ],
    },
    cx: 150,
    cy: 170,
    labelSide: 'left',
  },
  {
    id: 'two-pointers',
    code: 'TP',
    name: 'Two Pointers',
    numberLabel: 'PATTERN 04 · TWO POINTERS',
    subtitle: 'Do pointers, sorted array ya palindrome check. Left aur right ko smartly converge karo.',
    subtitleEn: 'Converging left/right cursors on sorted arrays, palindromes, and partitions in O(1) extra space.',
    status: 'done',
    prerequisites: ['arrays'],
    totalProblems: TWO_POINTERS_PROBLEMS.length,
    solvedCount: TWO_POINTERS_PROBLEMS.filter((p) => p.status === 'solved').length,
    hintsUsed: 2,
    totalHints: 10,
    timeTodayMin: 22,
    focusTip: 'Sorted array mein sum bada aaye to right ghatao, chhota aaye to left badhao — aur duplicates skip karna mat bhoolna.',
    focusTipEn: 'On sorted pairs, shrink `right` when the sum exceeds target, advance `left` when too small, and skip duplicates.',
    guideSummary: 'Opposite ends ya slow-fast pointers se extra space ke bina pairs aur partitions solve karo.',
    guideSummaryEn: 'Solve pair sums, triplets, and palindromes with converging pointers and O(1) space.',
    guideSteps: [
      'Input sorted nahi hai to pehle sort karne ka cost O(n log n) check karo.',
      '`left < right` loop mein sum compare karke ek pointer move karo.',
      '3Sum jaise problems mein duplicate values skip karne ke liye `while` check lagao.',
    ],
    guideStepsEn: [
      'Check if sorting first (O(n log n)) unlocks monotonic pointer movement.',
      'Compare state inside `while (left < right)` and move one boundary deterministically.',
      'Skip duplicate values with inner `while` guards on multi-sum variants.',
    ],
    templateCode: `function twoPointers(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const sum = nums[l] + nums[r];
    if (sum === target) return [l, r];
    if (sum < target) l++;
    else r--;
  }
  return [-1, -1];
}`,
    visual: {
      title: 'Converging Pointers (target = 10)',
      items: ['1', '2', '4', '6', '9', '11'],
      steps: [
        { left: 0, right: 5, stateLabel: '1 + 11 = 12 > 10', caption: 'Sum zyada hai -> right pointer ko ek step left lao.' },
        { left: 0, right: 4, stateLabel: '1 + 9 = 10 == 10', caption: 'Exact match mil gaya at [0, 4]!' },
      ],
    },
    cx: 382,
    cy: 170,
    labelSide: 'right',
  },
  {
    id: 'sliding-window',
    code: 'SW',
    name: 'Sliding Window',
    numberLabel: 'PATTERN 03 · SLIDING WINDOW',
    subtitle: 'Ek window, do pointers, ek pass. Pehle idea samjho, phir 15 questions solve karo.',
    subtitleEn: 'One dynamic window, two moving boundaries, one linear O(n) pass across subarrays and substrings.',
    status: 'in_progress',
    prerequisites: ['hashing'],
    totalProblems: SLIDING_WINDOW_PROBLEMS.length,
    solvedCount: SLIDING_WINDOW_PROBLEMS.filter((p) => p.status === 'solved').length,
    hintsUsed: 4,
    totalHints: 12,
    timeTodayMin: 54,
    focusTip: 'Window shrink karne ke liye while loop use karo, if nahi. Ek repeat aaya to left pointer tab tak badhao jab tak window valid na ho jaye.',
    focusTipEn: 'Shrink the window using a `while` loop, never a single `if`. Advance `left` until the invariant holds again.',
    guideSummary: 'Contiguous subarray ya substring problems mein window expand aur shrink karke O(n) solution banao.',
    guideSummaryEn: 'Maintain a valid contiguous window via incremental right-expansion and while-loop left-shrinking.',
    guideSteps: [
      'Right pointer har step pe aage badhao aur window state (`Set` ya `Map`) update karo.',
      'Jab window invalid ho jaye, `while` loop se left pointer aage badha ke valid banao.',
      'Har valid window ke baad `best = Math.max(best, right - left + 1)` update karo.',
    ],
    guideStepsEn: [
      'Expand `right` on every step and update window state (`Set` or frequency `Map`).',
      'Whenever the invariant breaks, shrink `left` in a `while` loop until valid again.',
      'Update `best = Math.max(best, right - left + 1)` after restoring validity.',
    ],
    templateCode: `function slidingWindow(s) {
  const seen = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (seen.has(s[right])) {
      seen.delete(s[left++]);
    }
    seen.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    visual: {
      title: 'Longest Unique Substring on "pwwkew"',
      items: ['p', 'w', 'w', 'k', 'e', 'w'],
      steps: [
        { left: 0, right: 0, stateLabel: 'seen = {p} · best = 1', caption: 'Expand right=0 ("p"). Window valid hai.' },
        { left: 0, right: 1, stateLabel: 'seen = {p,w} · best = 2', caption: 'Expand right=1 ("pw"). Length 2.' },
        { left: 2, right: 2, stateLabel: 'while repeat -> left=2 · seen = {w}', caption: 'right=2 pe "w" repeat hua! while loop "p" aur pehla "w" dono delete karke left=2 pe laata hai.' },
        { left: 2, right: 4, stateLabel: 'seen = {w,k,e} · best = 3', caption: 'Expand "wke" -> length 3! Yahi optimal answer hai.' },
        { left: 3, right: 5, stateLabel: 'seen = {k,e,w} · best = 3', caption: 'right=5 pe "w" repeat -> left moves to 3 ("kew"), best stays 3.' },
      ],
    },
    cx: 150,
    cy: 290,
    labelSide: 'left',
  },
  {
    id: 'binary-search',
    code: 'BS',
    name: 'Binary Search',
    numberLabel: 'PATTERN 05 · BINARY SEARCH',
    subtitle: 'Sorted space ko har step pe aadha karo. Search space arrays pe bhi aur answers pe bhi.',
    subtitleEn: 'Halve sorted arrays or monotonic feasibility ranges to achieve O(log n) search.',
    status: 'done',
    prerequisites: ['two-pointers'],
    totalProblems: BINARY_SEARCH_PROBLEMS.length,
    solvedCount: BINARY_SEARCH_PROBLEMS.filter((p) => p.status === 'solved').length,
    hintsUsed: 1,
    totalHints: 8,
    timeTodayMin: 16,
    focusTip: 'Rotated sorted array mein pehle check karo kaunsa half sorted hai, phir decide karo target us half mein hai ya nahi.',
    focusTipEn: 'In rotated sorted arrays, identify which half is sorted first, then test whether target lies inside that range.',
    guideSummary: 'Monotonic condition pe search space halve karke O(log n) lookup achieve karo.',
    guideSummaryEn: 'Halve any sorted interval or monotonic predicate range to find exact boundaries in O(log n).',
    guideSteps: [
      'Boundaries `lo = 0`, `hi = nums.length - 1` aur `mid = lo + ((hi - lo) >> 1)` rakho.',
      'Rotated arrays mein `nums[lo] <= nums[mid]` se sorted half identify karo.',
      'Boundary conditions mein `<=` vs `<` aur return value carefully verify karo.',
    ],
    guideStepsEn: [
      'Maintain `[lo, hi]` invariants and compute `mid = lo + ((hi - lo) >> 1)`.',
      'On rotated arrays, detect the sorted half via `nums[lo] <= nums[mid]`.',
      'Verify loop termination (`<=` vs `<`) for lower-bound vs exact lookup.',
    ],
    templateCode: `function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    visual: {
      title: 'Rotated Search (target = 0)',
      items: ['4', '5', '6', '7', '0', '1', '2'],
      steps: [
        { left: 0, right: 6, stateLabel: 'lo=0, hi=6, mid=3 (val 7)', caption: 'Left half [4..7] sorted hai, par 0 is range mein nahi -> lo = 4.' },
        { left: 4, right: 6, stateLabel: 'lo=4, hi=6, mid=5 (val 1)', caption: '1 > 0 -> target left mein hai -> hi = 4.' },
        { left: 4, right: 4, stateLabel: 'lo=4, hi=4, mid=4 (val 0)', caption: 'Found target 0 at index 4!' },
      ],
    },
    cx: 382,
    cy: 290,
    labelSide: 'right',
  },
  {
    id: 'linked-list',
    code: 'LL',
    name: 'Linked List',
    numberLabel: 'PATTERN 06 · LINKED LIST',
    subtitle: 'Slow-fast pointers, dummy head, aur in-place reversal.',
    subtitleEn: 'Slow/fast pointers, dummy head nodes, and in-place pointer rewiring.',
    status: 'locked',
    prerequisites: ['sliding-window'],
    totalProblems: LINKED_LIST_PROBLEMS.length,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 10,
    timeTodayMin: 0,
    focusTip: 'Sliding Window ke saare problems complete karke Linked List unlock karo.',
    focusTipEn: 'Master Sliding Window to unlock Linked List progression on the map — or practice anytime in Practice.',
    guideSummary: 'Dummy node aur pointer rewiring se cycles aur reversals handle karo.',
    guideSummaryEn: 'Use dummy sentinel nodes and slow/fast pointers to handle cycles, splits, and reversals cleanly.',
    guideSteps: [
      'Edge cases (head removal) clean rakhne ke liye dummy node banao.',
      'Cycle aur middle node ke liye slow (1x) + fast (2x) pointer chalao.',
    ],
    guideStepsEn: [
      'Prepend a dummy sentinel node when head deletions are possible.',
      'Advance slow by 1 and fast by 2 to locate midpoints or detect cycles in O(1) space.',
    ],
    templateCode: `function reverseList(head) {
  const res = [];
  for (let i = head.length - 1; i >= 0; i--) res.push(head[i]);
  return res;
}`,
    visual: {
      title: 'Fast & Slow Middle Pointer',
      items: ['1', '2', '3', '4', '5'],
      steps: [
        { left: 0, right: 0, stateLabel: 'slow=0, fast=0', caption: 'Start both pointers at head.' },
        { left: 1, right: 2, stateLabel: 'slow=1, fast=2', caption: 'Slow moves +1, Fast moves +2.' },
        { left: 2, right: 4, stateLabel: 'slow=2 (val 3) · fast=end', caption: 'Fast reaches end -> Slow sits at exact middle (3).' },
      ],
    },
    cx: 150,
    cy: 410,
    labelSide: 'left',
  },
  {
    id: 'stack',
    code: 'ST',
    name: 'Stack',
    numberLabel: 'PATTERN 07 · STACK',
    subtitle: 'Monotonic stack, bracket matching, aur next greater element.',
    subtitleEn: 'Monotonic stacks, expression evaluation, and balanced bracket matching.',
    status: 'locked',
    prerequisites: ['sliding-window', 'binary-search'],
    totalProblems: STACK_PROBLEMS.length,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 10,
    timeTodayMin: 0,
    focusTip: 'Sliding Window complete hone par Stack unlock hoga.',
    focusTipEn: 'Complete Sliding Window and Binary Search to unlock Stack on the map — or jump straight in via Practice.',
    guideSummary: 'LIFO order aur monotonic invariant se nearest greater/smaller queries solve karo.',
    guideSummaryEn: 'Keep a monotonic stack of indices to resolve nearest greater/smaller elements in O(n).',
    guideSteps: [
      'Stack mein values ke bajaye indices store karna zyada flexible hota hai.',
      'Jab current element stack top se condition break kare, pop karke answer fill karo.',
    ],
    guideStepsEn: [
      'Push indices rather than raw values so distance/width calculations stay O(1).',
      'Pop elements while the incoming element violates the stack monotonicity invariant.',
    ],
    templateCode: `function monotonicNextGreater(nums) {
  const res = new Array(nums.length).fill(-1);
  const stack = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[i] > nums[stack[stack.length - 1]]) {
      res[stack.pop()] = nums[i];
    }
    stack.push(i);
  }
  return res;
}`,
    visual: {
      title: 'Monotonic Decreasing Stack [73, 74, 75, 71, 76]',
      items: ['73', '74', '75', '71', '76'],
      steps: [
        { left: 0, right: 1, stateLabel: '74 > 73 -> pop 0, ans[0]=1', caption: '74 resolves 73 in 1 day.' },
        { left: 2, right: 4, stateLabel: '76 > 71,75 -> pop 3,2', caption: '76 resolves both 71 (1d) and 75 (2d) in O(n).' },
      ],
    },
    cx: 266,
    cy: 410,
    labelSide: 'right',
  },
  {
    id: 'trees',
    code: 'TR',
    name: 'Trees',
    numberLabel: 'PATTERN 08 · TREES',
    subtitle: 'DFS recursion, BFS level-order, aur subtree state propagation.',
    subtitleEn: 'DFS postorder/preorder recursion, BST bounds, and BFS level-order traversals.',
    status: 'locked',
    prerequisites: ['sliding-window', 'binary-search'],
    totalProblems: TREES_PROBLEMS.length,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 12,
    timeTodayMin: 0,
    focusTip: 'Sliding Window aur Binary Search ke baad Trees unlock hoga.',
    focusTipEn: 'Define clean null base cases and return subtree aggregates upward cleanly.',
    guideSummary: 'Har node pe local work aur children se return value combine karo.',
    guideSummaryEn: 'Solve each subtree recursively and combine left/right return values at the current node.',
    guideSteps: [
      'Base case `if (!node) return ...` sabse pehle likho.',
      'Top-down constraints (min/max bounds, remaining sum) parameters mein pass karo.',
    ],
    guideStepsEn: [
      'Handle null base cases first before descending into left and right children.',
      'Pass top-down constraints (e.g., BST min/max bounds) through recursive parameters.',
    ],
    templateCode: `function maxDepth(tree) {
  const dfs = (i) => {
    if (i >= tree.length || tree[i] === -1) return 0;
    return 1 + Math.max(dfs(2 * i + 1), dfs(2 * i + 2));
  };
  return dfs(0);
}`,
    cx: 382,
    cy: 410,
    labelSide: 'right',
  },
  {
    id: 'graphs',
    code: 'GR',
    name: 'Graphs',
    numberLabel: 'PATTERN 09 · GRAPHS',
    subtitle: 'BFS shortest path, DFS components, topological sort.',
    subtitleEn: 'Grid flood-fill DFS, multi-source BFS shortest paths, Union-Find, and Kahn topological sort.',
    status: 'locked',
    prerequisites: ['stack'],
    totalProblems: GRAPHS_PROBLEMS.length,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 12,
    timeTodayMin: 0,
    focusTip: 'Stack complete karne par Graphs unlock hoga.',
    focusTipEn: 'Mark visited immediately on enqueue in BFS to avoid duplicate states and TLE.',
    guideSummary: 'Visited set ke saath adjacency list ya grid traverse karo.',
    guideSummaryEn: 'Traverse adjacency lists or 4-directional grids with strict visited tracking.',
    guideSteps: [
      'Queue mein push karte hi visited mark karo taaki duplicate visits na hon.',
      'Dependencies wale problems mein in-degree array + Kahn BFS topo sort lagao.',
    ],
    guideStepsEn: [
      'Mark nodes visited as soon as you push them into the BFS queue.',
      'Use in-degree counts + queue (Kahn algorithm) for topological ordering and cycles.',
    ],
    templateCode: `function bfsShortestPath(n, adj, src) {
  const dist = new Array(n).fill(-1);
  const q = [src];
  dist[src] = 0;
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    for (const v of adj[u]) {
      if (dist[v] === -1) { dist[v] = dist[u] + 1; q.push(v); }
    }
  }
  return dist;
}`,
    cx: 208,
    cy: 530,
    labelSide: 'left',
  },
  {
    id: 'dp',
    code: 'DP',
    name: 'DP',
    numberLabel: 'PATTERN 10 · DYNAMIC PROGRAMMING',
    subtitle: 'State define karo, transition likho, memoize karo.',
    subtitleEn: 'Define subproblem state, recurrence transition, and base cases via memoization or 1D/2D tabulation.',
    status: 'locked',
    prerequisites: ['trees'],
    totalProblems: DP_PROBLEMS.length,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 14,
    timeTodayMin: 0,
    focusTip: 'Trees complete karne par DP unlock hoga.',
    focusTipEn: 'Start by naming `dp[i]` explicitly in plain English before writing loop transitions.',
    guideSummary: 'Overlapping subproblems ko memoization ya bottom-up table se solve karo.',
    guideSummaryEn: 'Eliminate exponential recomputation by caching or tabulating overlapping subproblem states.',
    guideSteps: [
      'Pehle recurrence relation likho, phir O(n) / O(1) space state transition banao.',
      '0/1 knapsack mein inner sum reverse loop mein chalao taaki item repeat na ho.',
    ],
    guideStepsEn: [
      'Write the recurrence relation first, then compress table dimensions where possible.',
      'Iterate capacity backwards in 0/1 knapsack so each item is picked at most once.',
    ],
    templateCode: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a - c >= 0) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    cx: 324,
    cy: 530,
    labelSide: 'right',
  },
];

export const PATTERN_EDGES: { from: string; to: string }[] = [
  { from: 'arrays', to: 'hashing' },
  { from: 'arrays', to: 'two-pointers' },
  { from: 'hashing', to: 'sliding-window' },
  { from: 'two-pointers', to: 'binary-search' },
  { from: 'sliding-window', to: 'linked-list' },
  { from: 'sliding-window', to: 'stack' },
  { from: 'binary-search', to: 'stack' },
  { from: 'binary-search', to: 'trees' },
  { from: 'stack', to: 'graphs' },
  { from: 'trees', to: 'dp' },
];

export const PROBLEMS: Problem[] = [
  ...SLIDING_WINDOW_PROBLEMS,
  ...ARRAYS_PROBLEMS,
  ...HASHING_PROBLEMS,
  ...TWO_POINTERS_PROBLEMS,
  ...BINARY_SEARCH_PROBLEMS,
  ...LINKED_LIST_PROBLEMS,
  ...STACK_PROBLEMS,
  ...TREES_PROBLEMS,
  ...GRAPHS_PROBLEMS,
  ...DP_PROBLEMS,
];

export const INITIAL_WEEKLY_BARS = [
  { day: 'M', height: 40, solved: 4, active: false, future: false },
  { day: 'T', height: 64, solved: 7, active: false, future: false },
  { day: 'W', height: 30, solved: 3, active: false, future: false },
  { day: 'T', height: 76, solved: 9, active: false, future: false },
  { day: 'F', height: 52, solved: 6, active: false, future: false },
  { day: 'S', height: 20, solved: 2, active: true, future: false },
  { day: 'S', height: 10, solved: 0, active: false, future: true },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'user',
    text: 'Why does my window shrink wrongly?',
  },
  {
    id: 'm2',
    sender: 'ai',
    text: 'Check when you move the left pointer. Try shrinking inside a while loop, not an if.',
    source: 'rule-based',
  },
];

export const LEADERBOARD_WEEK: LeaderboardEntry[] = [
  { rank: 1, name: 'Ishita Verma', solved: 78, streakDays: 21, xp: 3410, isFriend: true, avatarGradient: 'linear-gradient(135deg, #00F0FF 0%, #FF3DCB 100%)' },
  { rank: 2, name: 'Aarav Mehta', solved: 69, streakDays: 12, xp: 2980, isFriend: true, avatarGradient: 'linear-gradient(135deg, #9A9AB5 0%, #3A3A52 100%)' },
  { rank: 3, name: 'Rohan Das', solved: 64, streakDays: 9, xp: 2750, avatarGradient: 'linear-gradient(135deg, #FFB020 0%, #6B3A10 100%)' },
  { rank: 4, name: 'Kabir Singh', solved: 61, streakDays: 8, xp: 2540, isFriend: true },
  { rank: 5, name: 'Sana Qureshi', solved: 57, streakDays: 15, xp: 2310 },
  { rank: 6, name: 'Dev Malhotra', solved: 49, streakDays: 5, xp: 1980, isFriend: true },
  { rank: 7, name: 'You · Nawazish', solved: 42, streakDays: 7, xp: 1240, isYou: true, isFriend: true, avatarGradient: 'linear-gradient(135deg, #00F0FF 0%, #FF3DCB 100%)' },
  { rank: 8, name: 'Meera Nair', solved: 38, streakDays: 3, xp: 1105 },
];

export const LEADERBOARD_ALL_TIME: LeaderboardEntry[] = [
  { rank: 1, name: 'Ishita Verma', solved: 184, streakDays: 45, xp: 14820, isFriend: true, avatarGradient: 'linear-gradient(135deg, #00F0FF 0%, #FF3DCB 100%)' },
  { rank: 2, name: 'Sana Qureshi', solved: 171, streakDays: 32, xp: 13490, avatarGradient: 'linear-gradient(135deg, #9A9AB5 0%, #3A3A52 100%)' },
  { rank: 3, name: 'Aarav Mehta', solved: 162, streakDays: 28, xp: 12940, isFriend: true, avatarGradient: 'linear-gradient(135deg, #FFB020 0%, #6B3A10 100%)' },
  { rank: 4, name: 'Rohan Das', solved: 149, streakDays: 19, xp: 11210 },
  { rank: 5, name: 'Kabir Singh', solved: 132, streakDays: 14, xp: 9840, isFriend: true },
  { rank: 6, name: 'You · Nawazish', solved: 94, streakDays: 7, xp: 6420, isYou: true, isFriend: true, avatarGradient: 'linear-gradient(135deg, #00F0FF 0%, #FF3DCB 100%)' },
  { rank: 7, name: 'Dev Malhotra', solved: 88, streakDays: 11, xp: 5990, isFriend: true },
  { rank: 8, name: 'Meera Nair', solved: 76, streakDays: 9, xp: 4810 },
];
