import type { ChatMessage, LeaderboardEntry, PatternNode, Problem } from '../types';

export const PATTERN_NODES: PatternNode[] = [
  {
    id: 'arrays',
    code: 'AR',
    name: 'Arrays',
    numberLabel: 'PATTERN 01 · ARRAYS',
    subtitle: 'Traversal, prefix sums, aur in-place swaps. Sabse pehli neev yahi se banti hai.',
    status: 'done',
    totalProblems: 8,
    solvedCount: 8,
    hintsUsed: 2,
    totalHints: 10,
    timeTodayMin: 18,
    focusTip: 'Prefix sum array bana ke O(1) mein subarray sum nikalna seekho — nested loops ki zaroorat khatam.',
    guideSummary: 'Linear scan aur prefix accumulation se O(n²) brute-force ko O(n) mein convert karo.',
    guideSteps: [
      'Prefix array `pref[i]` mein index 0..i-1 ka running sum store karo.',
      'Kisi bhi range `[l, r]` ka sum `pref[r + 1] - pref[l]` se instant milta hai.',
      'In-place problems mein write pointer aur read pointer alag rakho.',
    ],
    templateCode: `function buildPrefixSum(nums) {
  const pref = new Array(nums.length + 1).fill(0);
  for (let i = 0; i < nums.length; i++) {
    pref[i + 1] = pref[i] + nums[i];
  }
  return pref;
}`,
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
    status: 'done',
    totalProblems: 8,
    solvedCount: 8,
    hintsUsed: 3,
    totalHints: 10,
    timeTodayMin: 14,
    focusTip: 'Har baar array scan karne se pehle socho: kya main `seen` Map mein complement O(1) mein lookup kar sakta hoon?',
    guideSummary: 'HashMap aur HashSet se membership check aur frequency counting ko constant time mein lao.',
    guideSteps: [
      'Key-value pair decide karo: value -> index ya element -> frequency.',
      'Check pehle karo, insert baad mein — taaki same element khud se match na ho.',
      'Grouping problems mein canonical key (jaise sorted string) use karo.',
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
    status: 'done',
    totalProblems: 7,
    solvedCount: 7,
    hintsUsed: 2,
    totalHints: 10,
    timeTodayMin: 22,
    focusTip: 'Sorted array mein sum bada aaye to right ghatao, chhota aaye to left badhao — aur duplicates skip karna mat bhoolna.',
    guideSummary: 'Opposite ends ya slow-fast pointers se extra space ke bina pairs aur partitions solve karo.',
    guideSteps: [
      'Input sorted nahi hai to pehle sort karne ka cost O(n log n) check karo.',
      '`left < right` loop mein sum compare karke ek pointer move karo.',
      '3Sum jaise problems mein duplicate values skip karne ke liye `while` check lagao.',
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
    cx: 382,
    cy: 170,
    labelSide: 'right',
  },
  {
    id: 'sliding-window',
    code: 'SW',
    name: 'Sliding Window',
    numberLabel: 'PATTERN 03 · SLIDING WINDOW',
    subtitle: 'Ek window, do pointers, ek pass. Pehle idea samjho, phir 9 questions solve karo.',
    status: 'in_progress',
    totalProblems: 9,
    solvedCount: 3,
    hintsUsed: 4,
    totalHints: 12,
    timeTodayMin: 54,
    focusTip: 'Window shrink karne ke liye while loop use karo, if nahi. Ek repeat aaya to left pointer tab tak badhao jab tak window valid na ho jaye.',
    guideSummary: 'Contiguous subarray ya substring problems mein window expand aur shrink karke O(n) solution banao.',
    guideSteps: [
      'Right pointer har step pe aage badhao aur window state (`Set` ya `Map`) update karo.',
      'Jab window invalid ho jaye, `while` loop se left pointer aage badha ke valid banao.',
      'Har valid window ke baad `best = Math.max(best, right - left + 1)` update karo.',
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
    status: 'done',
    totalProblems: 7,
    solvedCount: 7,
    hintsUsed: 1,
    totalHints: 8,
    timeTodayMin: 16,
    focusTip: 'Rotated sorted array mein pehle check karo kaunsa half sorted hai, phir decide karo target us half mein hai ya nahi.',
    guideSummary: 'Monotonic condition pe search space halve karke O(log n) lookup achieve karo.',
    guideSteps: [
      'Boundaries `lo = 0`, `hi = nums.length - 1` aur `mid = lo + ((hi - lo) >> 1)` rakho.',
      'Rotated arrays mein `nums[lo] <= nums[mid]` se sorted half identify karo.',
      'Boundary conditions mein `<=` vs `<` aur return value carefully verify karo.',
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
    status: 'locked',
    totalProblems: 8,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 10,
    timeTodayMin: 0,
    focusTip: 'Sliding Window ke 6 problems complete karke Linked List unlock karo.',
    guideSummary: 'Dummy node aur pointer rewiring se cycles aur reversals handle karo.',
    guideSteps: [
      'Edge cases (head removal) clean rakhne ke liye dummy node banao.',
      'Cycle aur middle node ke liye slow (1x) + fast (2x) pointer chalao.',
    ],
    templateCode: `// Unlocks after Sliding Window mastery`,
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
    status: 'locked',
    totalProblems: 8,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 10,
    timeTodayMin: 0,
    focusTip: 'Sliding Window complete hone par Stack unlock hoga.',
    guideSummary: 'LIFO order aur monotonic invariant se nearest greater/smaller queries solve karo.',
    guideSteps: [
      'Stack mein values ke bajaye indices store karna zyada flexible hota hai.',
    ],
    templateCode: `// Unlocks after Sliding Window mastery`,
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
    status: 'locked',
    totalProblems: 10,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 12,
    timeTodayMin: 0,
    focusTip: 'Binary Search aur Sliding Window ke baad Trees unlock hoga.',
    guideSummary: 'Har node pe local work aur children se return value combine karo.',
    guideSteps: ['Base case `if (!node) return ...` sabse pehle likho.'],
    templateCode: `// Unlocks after Sliding Window mastery`,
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
    status: 'locked',
    totalProblems: 10,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 12,
    timeTodayMin: 0,
    focusTip: 'Stack complete karne par Graphs unlock hoga.',
    guideSummary: 'Visited set ke saath adjacency list traverse karo.',
    guideSteps: ['Queue mein push karte hi visited mark karo.'],
    templateCode: `// Unlocks after Stack`,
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
    status: 'locked',
    totalProblems: 12,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 14,
    timeTodayMin: 0,
    focusTip: 'Trees complete karne par DP unlock hoga.',
    guideSummary: 'Overlapping subproblems ko memoization ya bottom-up table se solve karo.',
    guideSteps: ['Pehle recursive relation likho, phir state cache karo.'],
    templateCode: `// Unlocks after Trees`,
    cx: 324,
    cy: 530,
    labelSide: 'right',
  },
];

export const PATTERN_EDGES: { from: string; to: string; state: 'done' | 'in_progress' | 'locked' }[] = [
  { from: 'arrays', to: 'hashing', state: 'done' },
  { from: 'arrays', to: 'two-pointers', state: 'done' },
  { from: 'hashing', to: 'sliding-window', state: 'in_progress' },
  { from: 'two-pointers', to: 'binary-search', state: 'done' },
  { from: 'sliding-window', to: 'linked-list', state: 'locked' },
  { from: 'sliding-window', to: 'stack', state: 'locked' },
  { from: 'binary-search', to: 'stack', state: 'locked' },
  { from: 'binary-search', to: 'trees', state: 'locked' },
  { from: 'stack', to: 'graphs', state: 'locked' },
  { from: 'trees', to: 'dp', state: 'locked' },
];

export const PROBLEMS: Problem[] = [
  {
    id: 'longest-substring-without-repeating',
    title: 'Longest Substring Without Repeating Characters',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 34,
    status: 'resume',
    tags: ['sliding-window', 'hash-set', 'string'],
    description:
      'Given a string s, find the length of the longest substring that contains no repeating characters.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: s = "abcabcbb" Output: 3 (abc)' },
      { title: 'EXAMPLE 2', text: 'Input: s = "pwwkew" Output: 3 (wke)' },
    ],
    hints: [
      'Hint 1: What do you need to track about the current window?',
      'Hint 2: When a repeat appears, move the left pointer.',
    ],
    pseudocode: `seen = empty Set
left = 0, best = 0
for right from 0 to s.length - 1:
  while s[right] is in seen:
    remove s[left] from seen
    left = left + 1
  add s[right] to seen
  best = max(best, right - left + 1)
return best`,
    fnName: 'lengthOfLongestSubstring',
    starterCode: `function lengthOfLongestSubstring(s) {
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
    solutionCode: `function lengthOfLongestSubstring(s) {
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
    testCases: [
      { id: 1, label: 'Case 1', args: ['abcabcbb'], inputDisplay: 's = "abcabcbb"', expected: 3, expectedDisplay: '3', initialStatus: 'pass' },
      { id: 2, label: 'Case 2', args: ['bbbbb'], inputDisplay: 's = "bbbbb"', expected: 1, expectedDisplay: '1', initialStatus: 'pass' },
      { id: 3, label: 'Case 3', args: ['pwwkew'], inputDisplay: 's = "pwwkew"', expected: 3, expectedDisplay: '3', initialStatus: 'fail' },
      { id: 4, label: 'Case 4', args: ['dvdf'], inputDisplay: 's = "dvdf"', expected: 3, expectedDisplay: '3', initialStatus: 'idle' },
    ],
    xpReward: 120,
  },
  {
    id: 'two-sum',
    title: 'Two Sum',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 52,
    status: 'solved',
    tags: ['hashing', 'array'],
    description:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [2,7,11,15], target = 9 Output: [0,1]' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [3,2,4], target = 6 Output: [1,2]' },
    ],
    hints: [
      'Hint 1: Store each visited number and its index in a Map.',
      'Hint 2: Check if (target - nums[i]) already exists before inserting.',
    ],
    pseudocode: `seen = empty Map
for i from 0 to nums.length - 1:
  complement = target - nums[i]
  if seen has complement: return [seen[complement], i]
  seen[nums[i]] = i`,
    fnName: 'twoSum',
    starterCode: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    solutionCode: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[2, 7, 11, 15], 9], inputDisplay: 'nums = [2,7,11,15], target = 9', expected: [0, 1], expectedDisplay: '[0,1]' },
      { id: 2, label: 'Case 2', args: [[3, 2, 4], 6], inputDisplay: 'nums = [3,2,4], target = 6', expected: [1, 2], expectedDisplay: '[1,2]' },
      { id: 3, label: 'Case 3', args: [[3, 3], 6], inputDisplay: 'nums = [3,3], target = 6', expected: [0, 1], expectedDisplay: '[0,1]' },
      { id: 4, label: 'Case 4', args: [[-1, -2, -3, -4, -5], -8], inputDisplay: 'nums = [-1,-2,-3,-4,-5], target = -8', expected: [2, 4], expectedDisplay: '[2,4]' },
    ],
    xpReward: 60,
  },
  {
    id: 'maximum-average-subarray-i',
    title: 'Maximum Average Subarray I',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'E',
    acceptance: 46,
    status: 'solved',
    tags: ['sliding-window', 'fixed-window', 'array'],
    description:
      'Find a contiguous subarray whose length is equal to k that has the maximum average value and return this value.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [1,12,-5,-6,50,3], k = 4 Output: 12.75' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [5], k = 1 Output: 5' },
    ],
    hints: [
      'Hint 1: Maintain a fixed-size window sum of length k.',
      'Hint 2: Slide by adding nums[i] and subtracting nums[i - k].',
    ],
    pseudocode: `windowSum = sum of first k elements
best = windowSum
for i from k to nums.length - 1:
  windowSum += nums[i] - nums[i - k]
  best = max(best, windowSum)
return best / k`,
    fnName: 'findMaxAverage',
    starterCode: `function findMaxAverage(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k];
    if (sum > best) best = sum;
  }
  return best / k;
}`,
    solutionCode: `function findMaxAverage(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k];
    if (sum > best) best = sum;
  }
  return best / k;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[1, 12, -5, -6, 50, 3], 4], inputDisplay: 'nums = [1,12,-5,-6,50,3], k = 4', expected: 12.75, expectedDisplay: '12.75' },
      { id: 2, label: 'Case 2', args: [[5], 1], inputDisplay: 'nums = [5], k = 1', expected: 5, expectedDisplay: '5' },
      { id: 3, label: 'Case 3', args: [[0, 4, 0, 3, 2], 1], inputDisplay: 'nums = [0,4,0,3,2], k = 1', expected: 4, expectedDisplay: '4' },
      { id: 4, label: 'Case 4', args: [[-1, -2, -3, -4], 2], inputDisplay: 'nums = [-1,-2,-3,-4], k = 2', expected: -1.5, expectedDisplay: '-1.5' },
    ],
    xpReward: 70,
  },
  {
    id: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'E',
    acceptance: 54,
    status: 'solved',
    tags: ['sliding-window', 'greedy'],
    description:
      'You are given an array prices where prices[i] is the price of a given stock on the ith day. Return the maximum profit you can achieve.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: prices = [7,1,5,3,6,4] Output: 5 (buy 1, sell 6)' },
      { title: 'EXAMPLE 2', text: 'Input: prices = [7,6,4,3,1] Output: 0' },
    ],
    hints: [
      'Hint 1: Track the lowest price seen so far as the left pointer.',
      'Hint 2: At each day, compare prices[i] - minPrice against bestProfit.',
    ],
    pseudocode: `minPrice = Infinity, best = 0
for price in prices:
  minPrice = min(minPrice, price)
  best = max(best, price - minPrice)
return best`,
    fnName: 'maxProfit',
    starterCode: `function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else if (p - minPrice > best) best = p - minPrice;
  }
  return best;
}`,
    solutionCode: `function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else if (p - minPrice > best) best = p - minPrice;
  }
  return best;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[7, 1, 5, 3, 6, 4]], inputDisplay: 'prices = [7,1,5,3,6,4]', expected: 5, expectedDisplay: '5' },
      { id: 2, label: 'Case 2', args: [[7, 6, 4, 3, 1]], inputDisplay: 'prices = [7,6,4,3,1]', expected: 0, expectedDisplay: '0' },
      { id: 3, label: 'Case 3', args: [[2, 4, 1]], inputDisplay: 'prices = [2,4,1]', expected: 2, expectedDisplay: '2' },
      { id: 4, label: 'Case 4', args: [[1, 2]], inputDisplay: 'prices = [1,2]', expected: 1, expectedDisplay: '1' },
    ],
    xpReward: 70,
  },
  {
    id: 'contains-duplicate-ii',
    title: 'Contains Duplicate II',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'E',
    acceptance: 45,
    status: 'solved',
    tags: ['sliding-window', 'hash-set'],
    description:
      'Given an integer array nums and an integer k, return true if there are two distinct indices i and j such that nums[i] == nums[j] and abs(i - j) <= k.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [1,2,3,1], k = 3 Output: true' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [1,2,3,1,2,3], k = 2 Output: false' },
    ],
    hints: [
      'Hint 1: Keep a Set of at most k elements in the current window.',
      'Hint 2: When i > k, remove nums[i - k - 1] from the Set.',
    ],
    pseudocode: `window = empty Set
for i from 0 to nums.length - 1:
  if window has nums[i]: return true
  add nums[i] to window
  if window.size > k: delete nums[i - k]
return false`,
    fnName: 'containsNearbyDuplicate',
    starterCode: `function containsNearbyDuplicate(nums, k) {
  const window = new Set();
  for (let i = 0; i < nums.length; i++) {
    if (window.has(nums[i])) return true;
    window.add(nums[i]);
    if (window.size > k) window.delete(nums[i - k]);
  }
  return false;
}`,
    solutionCode: `function containsNearbyDuplicate(nums, k) {
  const window = new Set();
  for (let i = 0; i < nums.length; i++) {
    if (window.has(nums[i])) return true;
    window.add(nums[i]);
    if (window.size > k) window.delete(nums[i - k]);
  }
  return false;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[1, 2, 3, 1], 3], inputDisplay: 'nums = [1,2,3,1], k = 3', expected: true, expectedDisplay: 'true' },
      { id: 2, label: 'Case 2', args: [[1, 0, 1, 1], 1], inputDisplay: 'nums = [1,0,1,1], k = 1', expected: true, expectedDisplay: 'true' },
      { id: 3, label: 'Case 3', args: [[1, 2, 3, 1, 2, 3], 2], inputDisplay: 'nums = [1,2,3,1,2,3], k = 2', expected: false, expectedDisplay: 'false' },
      { id: 4, label: 'Case 4', args: [[99, 99], 2], inputDisplay: 'nums = [99,99], k = 2', expected: true, expectedDisplay: 'true' },
    ],
    xpReward: 70,
  },
  {
    id: '3sum',
    title: '3Sum',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'M',
    acceptance: 33,
    status: 'unsolved',
    tags: ['two-pointers', 'sorting', 'array'],
    description:
      'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, j != k, and nums[i] + nums[j] + nums[k] == 0.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [-1,0,1,2,-1,-4] Output: [[-1,-1,2],[-1,0,1]]' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [0,1,1] Output: []' },
    ],
    hints: [
      'Hint 1: Sort nums first so you can use Two Pointers for the remaining pair.',
      'Hint 2: Skip duplicate anchor values and duplicate left/right values.',
    ],
    pseudocode: `sort nums
for i from 0 to n - 3:
  if i > 0 and nums[i] == nums[i - 1]: continue
  l = i + 1, r = n - 1
  while l < r:
    sum = nums[i] + nums[l] + nums[r]
    if sum == 0: push triplet, skip duplicates
    else if sum < 0: l++
    else: r--`,
    fnName: 'threeSum',
    starterCode: `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const res = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      if (sum === 0) {
        res.push([nums[i], nums[l], nums[r]]);
        while (l < r && nums[l] === nums[l + 1]) l++;
        while (l < r && nums[r] === nums[r - 1]) r--;
        l++; r--;
      } else if (sum < 0) l++;
      else r--;
    }
  }
  return res;
}`,
    solutionCode: `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const res = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      if (sum === 0) {
        res.push([nums[i], nums[l], nums[r]]);
        while (l < r && nums[l] === nums[l + 1]) l++;
        while (l < r && nums[r] === nums[r - 1]) r--;
        l++; r--;
      } else if (sum < 0) l++;
      else r--;
    }
  }
  return res;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[-1, 0, 1, 2, -1, -4]], inputDisplay: 'nums = [-1,0,1,2,-1,-4]', expected: [[-1, -1, 2], [-1, 0, 1]], expectedDisplay: '[[-1,-1,2],[-1,0,1]]' },
      { id: 2, label: 'Case 2', args: [[0, 1, 1]], inputDisplay: 'nums = [0,1,1]', expected: [], expectedDisplay: '[]' },
      { id: 3, label: 'Case 3', args: [[0, 0, 0]], inputDisplay: 'nums = [0,0,0]', expected: [[0, 0, 0]], expectedDisplay: '[[0,0,0]]' },
      { id: 4, label: 'Case 4', args: [[-2, 0, 1, 1, 2]], inputDisplay: 'nums = [-2,0,1,1,2]', expected: [[-2, 0, 2], [-2, 1, 1]], expectedDisplay: '[[-2,0,2],[-2,1,1]]' },
    ],
    xpReward: 130,
  },
  {
    id: 'search-in-rotated-sorted-array',
    title: 'Search in Rotated Sorted Array',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 38,
    status: 'unsolved',
    tags: ['binary-search', 'array'],
    description:
      'Given the array nums after a possible rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums. Must run in O(log n).',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [4,5,6,7,0,1,2], target = 0 Output: 4' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [4,5,6,7,0,1,2], target = 3 Output: -1' },
    ],
    hints: [
      'Hint 1: At least one half [lo..mid] or [mid..hi] is always strictly sorted.',
      'Hint 2: Check whether target lies inside the sorted half to discard the other half.',
    ],
    pseudocode: `lo = 0, hi = nums.length - 1
while lo <= hi:
  mid = floor((lo + hi) / 2)
  if nums[mid] == target: return mid
  if nums[lo] <= nums[mid]:
    if nums[lo] <= target < nums[mid]: hi = mid - 1
    else: lo = mid + 1
  else:
    if nums[mid] < target <= nums[hi]: lo = mid + 1
    else: hi = mid - 1
return -1`,
    fnName: 'search',
    starterCode: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    solutionCode: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[4, 5, 6, 7, 0, 1, 2], 0], inputDisplay: 'nums = [4,5,6,7,0,1,2], target = 0', expected: 4, expectedDisplay: '4' },
      { id: 2, label: 'Case 2', args: [[4, 5, 6, 7, 0, 1, 2], 3], inputDisplay: 'nums = [4,5,6,7,0,1,2], target = 3', expected: -1, expectedDisplay: '-1' },
      { id: 3, label: 'Case 3', args: [[1], 0], inputDisplay: 'nums = [1], target = 0', expected: -1, expectedDisplay: '-1' },
      { id: 4, label: 'Case 4', args: [[5, 1, 3], 5], inputDisplay: 'nums = [5,1,3], target = 5', expected: 0, expectedDisplay: '0' },
    ],
    xpReward: 130,
  },
  {
    id: 'minimum-window-substring',
    title: 'Minimum Window Substring',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'H',
    acceptance: 41,
    status: 'unsolved',
    tags: ['sliding-window', 'hash-map', 'string'],
    description:
      'Given two strings s and t, return the minimum window substring of s such that every character in t (including duplicates) is included in the window.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: s = "ADOBECODEBANC", t = "ABC" Output: "BANC"' },
      { title: 'EXAMPLE 2', text: 'Input: s = "a", t = "aa" Output: ""' },
    ],
    hints: [
      'Hint 1: Track required character frequencies from t and how many unique requirements are satisfied.',
      'Hint 2: Once satisfied == required, shrink from left to minimize window length.',
    ],
    pseudocode: `need = frequency map of t
have = 0, needCount = need.size
left = 0, bestLen = Infinity, bestStart = 0
for right in 0..s.length-1:
  add s[right] to window; update have
  while have == needCount:
    update best window
    remove s[left] from window; left++
return slice`,
    fnName: 'minWindow',
    starterCode: `function minWindow(s, t) {
  if (!t || s.length < t.length) return '';
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  const win = new Map();
  let have = 0, needCount = need.size, left = 0;
  let bestLen = Infinity, bestStart = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    win.set(ch, (win.get(ch) || 0) + 1);
    if (need.has(ch) && win.get(ch) === need.get(ch)) have++;
    while (have === needCount) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const lc = s[left++];
      win.set(lc, win.get(lc) - 1);
      if (need.has(lc) && win.get(lc) < need.get(lc)) have--;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}`,
    solutionCode: `function minWindow(s, t) {
  if (!t || s.length < t.length) return '';
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  const win = new Map();
  let have = 0, needCount = need.size, left = 0;
  let bestLen = Infinity, bestStart = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    win.set(ch, (win.get(ch) || 0) + 1);
    if (need.has(ch) && win.get(ch) === need.get(ch)) have++;
    while (have === needCount) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const lc = s[left++];
      win.set(lc, win.get(lc) - 1);
      if (need.has(lc) && win.get(lc) < need.get(lc)) have--;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: ['ADOBECODEBANC', 'ABC'], inputDisplay: 's = "ADOBECODEBANC", t = "ABC"', expected: 'BANC', expectedDisplay: '"BANC"' },
      { id: 2, label: 'Case 2', args: ['a', 'a'], inputDisplay: 's = "a", t = "a"', expected: 'a', expectedDisplay: '"a"' },
      { id: 3, label: 'Case 3', args: ['a', 'aa'], inputDisplay: 's = "a", t = "aa"', expected: '', expectedDisplay: '""' },
      { id: 4, label: 'Case 4', args: ['ab', 'b'], inputDisplay: 's = "ab", t = "b"', expected: 'b', expectedDisplay: '"b"' },
    ],
    xpReward: 200,
  },
  {
    id: 'maximum-subarray',
    title: 'Maximum Subarray',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 51,
    status: 'solved',
    tags: ['arrays', 'kadane'],
    description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [-2,1,-3,4,-1,2,1,-5,4] Output: 6' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [1] Output: 1' },
    ],
    hints: [
      'Hint 1: Reset current sum to nums[i] whenever current sum drops below 0.',
      'Hint 2: Track global best across all indices.',
    ],
    pseudocode: `cur = nums[0], best = nums[0]
for i from 1 to nums.length - 1:
  cur = max(nums[i], cur + nums[i])
  best = max(best, cur)
return best`,
    fnName: 'maxSubArray',
    starterCode: `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
    solutionCode: `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], inputDisplay: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', expected: 6, expectedDisplay: '6' },
      { id: 2, label: 'Case 2', args: [[1]], inputDisplay: 'nums = [1]', expected: 1, expectedDisplay: '1' },
      { id: 3, label: 'Case 3', args: [[5, 4, -1, 7, 8]], inputDisplay: 'nums = [5,4,-1,7,8]', expected: 23, expectedDisplay: '23' },
      { id: 4, label: 'Case 4', args: [[-2, -1]], inputDisplay: 'nums = [-2,-1]', expected: -1, expectedDisplay: '-1' },
    ],
    xpReward: 100,
  },
  {
    id: 'permutation-in-string',
    title: 'Permutation in String',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 44,
    status: 'unsolved',
    tags: ['sliding-window', 'fixed-window', 'string'],
    description:
      'Given two strings s1 and s2, return true if s2 contains a permutation of s1, or false otherwise.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: s1 = "ab", s2 = "eidbaooo" Output: true' },
      { title: 'EXAMPLE 2', text: 'Input: s1 = "ab", s2 = "eidboaoo" Output: false' },
    ],
    hints: [
      'Hint 1: A permutation has the exact same character counts over a fixed window of size s1.length.',
      'Hint 2: Compare two 26-letter frequency arrays as you slide the window.',
    ],
    pseudocode: `if s1.length > s2.length: return false
count1 = freq(s1), count2 = freq(s2[0..s1.length-1])
slide window across s2 and check if counts match`,
    fnName: 'checkInclusion',
    starterCode: `function checkInclusion(s1, s2) {
  if (s1.length > s2.length) return false;
  const c1 = new Array(26).fill(0);
  const c2 = new Array(26).fill(0);
  const a = 'a'.charCodeAt(0);
  for (let i = 0; i < s1.length; i++) {
    c1[s1.charCodeAt(i) - a]++;
    c2[s2.charCodeAt(i) - a]++;
  }
  const same = () => c1.every((v, idx) => v === c2[idx]);
  if (same()) return true;
  for (let i = s1.length; i < s2.length; i++) {
    c2[s2.charCodeAt(i) - a]++;
    c2[s2.charCodeAt(i - s1.length) - a]--;
    if (same()) return true;
  }
  return false;
}`,
    solutionCode: `function checkInclusion(s1, s2) {
  if (s1.length > s2.length) return false;
  const c1 = new Array(26).fill(0);
  const c2 = new Array(26).fill(0);
  const a = 'a'.charCodeAt(0);
  for (let i = 0; i < s1.length; i++) {
    c1[s1.charCodeAt(i) - a]++;
    c2[s2.charCodeAt(i) - a]++;
  }
  const same = () => c1.every((v, idx) => v === c2[idx]);
  if (same()) return true;
  for (let i = s1.length; i < s2.length; i++) {
    c2[s2.charCodeAt(i) - a]++;
    c2[s2.charCodeAt(i - s1.length) - a]--;
    if (same()) return true;
  }
  return false;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: ['ab', 'eidbaooo'], inputDisplay: 's1 = "ab", s2 = "eidbaooo"', expected: true, expectedDisplay: 'true' },
      { id: 2, label: 'Case 2', args: ['ab', 'eidboaoo'], inputDisplay: 's1 = "ab", s2 = "eidboaoo"', expected: false, expectedDisplay: 'false' },
      { id: 3, label: 'Case 3', args: ['adc', 'dcda'], inputDisplay: 's1 = "adc", s2 = "dcda"', expected: true, expectedDisplay: 'true' },
      { id: 4, label: 'Case 4', args: ['hello', 'ooolleoooleh'], inputDisplay: 's1 = "hello", s2 = "ooolleoooleh"', expected: false, expectedDisplay: 'false' },
    ],
    xpReward: 120,
  },
  {
    id: 'longest-repeating-character-replacement',
    title: 'Longest Repeating Character Replacement',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 53,
    status: 'unsolved',
    tags: ['sliding-window', 'hash-map', 'string'],
    description:
      'You are given a string s and an integer k. Return the length of the longest substring containing the same letter after replacing at most k characters.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: s = "ABAB", k = 2 Output: 4' },
      { title: 'EXAMPLE 2', text: 'Input: s = "AABABBA", k = 1 Output: 4' },
    ],
    hints: [
      'Hint 1: Window is valid while (windowLen - maxFreq <= k).',
      'Hint 2: Shrink from left when replacements needed exceed k.',
    ],
    pseudocode: `counts = Map, left = 0, maxFreq = 0, best = 0
for right in 0..s.length-1:
  increment counts[s[right]]
  maxFreq = max(maxFreq, counts[s[right]])
  while (right - left + 1) - maxFreq > k:
    decrement counts[s[left]]; left++
  best = max(best, right - left + 1)`,
    fnName: 'characterReplacement',
    starterCode: `function characterReplacement(s, k) {
  const counts = new Map();
  let left = 0, maxFreq = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    counts.set(ch, (counts.get(ch) || 0) + 1);
    maxFreq = Math.max(maxFreq, counts.get(ch));
    while (right - left + 1 - maxFreq > k) {
      const lc = s[left++];
      counts.set(lc, counts.get(lc) - 1);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    solutionCode: `function characterReplacement(s, k) {
  const counts = new Map();
  let left = 0, maxFreq = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    counts.set(ch, (counts.get(ch) || 0) + 1);
    maxFreq = Math.max(maxFreq, counts.get(ch));
    while (right - left + 1 - maxFreq > k) {
      const lc = s[left++];
      counts.set(lc, counts.get(lc) - 1);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: ['ABAB', 2], inputDisplay: 's = "ABAB", k = 2', expected: 4, expectedDisplay: '4' },
      { id: 2, label: 'Case 2', args: ['AABABBA', 1], inputDisplay: 's = "AABABBA", k = 1', expected: 4, expectedDisplay: '4' },
      { id: 3, label: 'Case 3', args: ['AAAA', 0], inputDisplay: 's = "AAAA", k = 0', expected: 4, expectedDisplay: '4' },
      { id: 4, label: 'Case 4', args: ['ABCDE', 1], inputDisplay: 's = "ABCDE", k = 1', expected: 2, expectedDisplay: '2' },
    ],
    xpReward: 130,
  },
  {
    id: 'fruit-into-baskets',
    title: 'Fruit Into Baskets',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 44,
    status: 'unsolved',
    tags: ['sliding-window', 'hash-map', 'array'],
    description:
      'Given an array fruits where fruits[i] is the type of fruit the ith tree produces, return the maximum number of fruits you can pick with at most 2 distinct types.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: fruits = [1,2,1] Output: 3' },
      { title: 'EXAMPLE 2', text: 'Input: fruits = [1,2,3,2,2] Output: 4' },
    ],
    hints: [
      'Hint 1: Longest subarray with at most 2 distinct numbers.',
      'Hint 2: Use a Map to track counts and delete keys when count hits 0.',
    ],
    pseudocode: `baskets = Map
left = 0, best = 0
for right in 0..fruits.length-1:
  add fruits[right] to baskets
  while baskets.size > 2:
    decrement baskets[fruits[left]] (delete if 0); left++
  best = max(best, right - left + 1)`,
    fnName: 'totalFruit',
    starterCode: `function totalFruit(fruits) {
  const baskets = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < fruits.length; right++) {
    baskets.set(fruits[right], (baskets.get(fruits[right]) || 0) + 1);
    while (baskets.size > 2) {
      const f = fruits[left++];
      baskets.set(f, baskets.get(f) - 1);
      if (baskets.get(f) === 0) baskets.delete(f);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    solutionCode: `function totalFruit(fruits) {
  const baskets = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < fruits.length; right++) {
    baskets.set(fruits[right], (baskets.get(fruits[right]) || 0) + 1);
    while (baskets.size > 2) {
      const f = fruits[left++];
      baskets.set(f, baskets.get(f) - 1);
      if (baskets.get(f) === 0) baskets.delete(f);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[1, 2, 1]], inputDisplay: 'fruits = [1,2,1]', expected: 3, expectedDisplay: '3' },
      { id: 2, label: 'Case 2', args: [[0, 1, 2, 2]], inputDisplay: 'fruits = [0,1,2,2]', expected: 3, expectedDisplay: '3' },
      { id: 3, label: 'Case 3', args: [[1, 2, 3, 2, 2]], inputDisplay: 'fruits = [1,2,3,2,2]', expected: 4, expectedDisplay: '4' },
      { id: 4, label: 'Case 4', args: [[3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]], inputDisplay: 'fruits = [3,3,3,1,2,1,1,2,3,3,4]', expected: 5, expectedDisplay: '5' },
    ],
    xpReward: 120,
  },
  {
    id: 'subarrays-with-k-different-integers',
    title: 'Subarrays with K Different Integers',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'H',
    acceptance: 63,
    status: 'unsolved',
    tags: ['sliding-window', 'at-most-k'],
    description:
      'Given an integer array nums and an integer k, return the number of good subarrays of nums with exactly k different integers.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [1,2,1,2,3], k = 2 Output: 7' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [1,2,1,3,4], k = 3 Output: 3' },
    ],
    hints: [
      'Hint 1: Exact(k) = atMost(k) - atMost(k - 1).',
      'Hint 2: Each valid right index contributes (right - left + 1) subarrays.',
    ],
    pseudocode: `return atMost(nums, k) - atMost(nums, k - 1)`,
    fnName: 'subarraysWithKDistinct',
    starterCode: `function subarraysWithKDistinct(nums, k) {
  const atMost = (limit) => {
    const freq = new Map();
    let left = 0, total = 0;
    for (let right = 0; right < nums.length; right++) {
      freq.set(nums[right], (freq.get(nums[right]) || 0) + 1);
      while (freq.size > limit) {
        const val = nums[left++];
        freq.set(val, freq.get(val) - 1);
        if (freq.get(val) === 0) freq.delete(val);
      }
      total += right - left + 1;
    }
    return total;
  };
  return atMost(k) - atMost(k - 1);
}`,
    solutionCode: `function subarraysWithKDistinct(nums, k) {
  const atMost = (limit) => {
    const freq = new Map();
    let left = 0, total = 0;
    for (let right = 0; right < nums.length; right++) {
      freq.set(nums[right], (freq.get(nums[right]) || 0) + 1);
      while (freq.size > limit) {
        const val = nums[left++];
        freq.set(val, freq.get(val) - 1);
        if (freq.get(val) === 0) freq.delete(val);
      }
      total += right - left + 1;
    }
    return total;
  };
  return atMost(k) - atMost(k - 1);
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[1, 2, 1, 2, 3], 2], inputDisplay: 'nums = [1,2,1,2,3], k = 2', expected: 7, expectedDisplay: '7' },
      { id: 2, label: 'Case 2', args: [[1, 2, 1, 3, 4], 3], inputDisplay: 'nums = [1,2,1,3,4], k = 3', expected: 3, expectedDisplay: '3' },
      { id: 3, label: 'Case 3', args: [[1, 1, 1], 1], inputDisplay: 'nums = [1,1,1], k = 1', expected: 6, expectedDisplay: '6' },
      { id: 4, label: 'Case 4', args: [[1, 2, 3], 2], inputDisplay: 'nums = [1,2,3], k = 2', expected: 2, expectedDisplay: '2' },
    ],
    xpReward: 190,
  },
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
