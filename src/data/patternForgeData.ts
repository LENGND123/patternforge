import type { ChatMessage, LeaderboardEntry, PatternNode, Problem } from '../types';

export const PATTERN_NODES: PatternNode[] = [
  {
    id: 'arrays',
    code: 'AR',
    name: 'Arrays',
    numberLabel: 'PATTERN 01 · ARRAYS',
    subtitle: 'Traversal, prefix sums, aur in-place swaps. Sabse pehli neev yahi se banti hai.',
    status: 'done',
    prerequisites: [],
    totalProblems: 3,
    solvedCount: 3,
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
    status: 'done',
    prerequisites: ['arrays'],
    totalProblems: 3,
    solvedCount: 3,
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
    status: 'done',
    prerequisites: ['arrays'],
    totalProblems: 3,
    solvedCount: 2,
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
    subtitle: 'Ek window, do pointers, ek pass. Pehle idea samjho, phir 9 questions solve karo.',
    status: 'in_progress',
    prerequisites: ['hashing'],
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
    status: 'done',
    prerequisites: ['two-pointers'],
    totalProblems: 3,
    solvedCount: 2,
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
    status: 'locked',
    prerequisites: ['sliding-window'],
    totalProblems: 3,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 10,
    timeTodayMin: 0,
    focusTip: 'Sliding Window ke saare problems complete karke Linked List unlock karo.',
    guideSummary: 'Dummy node aur pointer rewiring se cycles aur reversals handle karo.',
    guideSteps: [
      'Edge cases (head removal) clean rakhne ke liye dummy node banao.',
      'Cycle aur middle node ke liye slow (1x) + fast (2x) pointer chalao.',
    ],
    templateCode: `function reverseList(arr) {
  let l = 0, r = arr.length - 1;
  while (l < r) {
    [arr[l], arr[r]] = [arr[r], arr[l]];
    l++; r--;
  }
  return arr;
}`,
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
    prerequisites: ['sliding-window', 'binary-search'],
    totalProblems: 3,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 10,
    timeTodayMin: 0,
    focusTip: 'Sliding Window complete hone par Stack unlock hoga.',
    guideSummary: 'LIFO order aur monotonic invariant se nearest greater/smaller queries solve karo.',
    guideSteps: [
      'Stack mein values ke bajaye indices store karna zyada flexible hota hai.',
      'Jab current element stack top se condition break kare, pop karke answer fill karo.',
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
    prerequisites: ['sliding-window', 'binary-search'],
    totalProblems: 2,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 12,
    timeTodayMin: 0,
    focusTip: 'Sliding Window aur Binary Search ke baad Trees unlock hoga.',
    guideSummary: 'Har node pe local work aur children se return value combine karo.',
    guideSteps: ['Base case `if (!node) return ...` sabse pehle likho.'],
    templateCode: `function maxDepthLevelOrder(levels) {
  return levels.length;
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
    status: 'locked',
    prerequisites: ['stack'],
    totalProblems: 2,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 12,
    timeTodayMin: 0,
    focusTip: 'Stack complete karne par Graphs unlock hoga.',
    guideSummary: 'Visited set ke saath adjacency list ya grid traverse karo.',
    guideSteps: ['Queue mein push karte hi visited mark karo taaki duplicate visits na hon.'],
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
    prerequisites: ['trees'],
    totalProblems: 2,
    solvedCount: 0,
    hintsUsed: 0,
    totalHints: 14,
    timeTodayMin: 0,
    focusTip: 'Trees complete karne par DP unlock hoga.',
    guideSummary: 'Overlapping subproblems ko memoization ya bottom-up table se solve karo.',
    guideSteps: ['Pehle recurrence relation likho, phir O(n) / O(1) space state transition banao.'],
    templateCode: `// Unlocks after Trees`,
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
      'Hint 2: When a repeat appears, move the left pointer with a while loop, not an if.',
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
    // Intentional single-shrink bug matching AI Tutor & Paper's Case 1✓ Case 2✓ Case 3✗!
    starterCode: `function lengthOfLongestSubstring(s) {
  const seen = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    if (seen.has(s[right])) {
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
      { id: 4, label: 'Case 4', args: ['abba'], inputDisplay: 's = "abba"', expected: 2, expectedDisplay: '2', initialStatus: 'idle' },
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
    id: 'valid-anagram',
    title: 'Valid Anagram',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 65,
    status: 'solved',
    tags: ['hashing', 'frequency', 'string'],
    description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: s = "anagram", t = "nagaram" Output: true' },
      { title: 'EXAMPLE 2', text: 'Input: s = "rat", t = "car" Output: false' },
    ],
    hints: [
      'Hint 1: If lengths differ, they cannot be anagrams.',
      'Hint 2: Increment counts for s and decrement for t in a Map.',
    ],
    pseudocode: `if s.length != t.length return false
count = Map of chars in s
for ch in t: decrement count[ch]; if < 0 return false
return true`,
    fnName: 'isAnagram',
    starterCode: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);
  for (const ch of t) {
    const next = (counts.get(ch) || 0) - 1;
    if (next < 0) return false;
    counts.set(ch, next);
  }
  return true;
}`,
    solutionCode: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);
  for (const ch of t) {
    const next = (counts.get(ch) || 0) - 1;
    if (next < 0) return false;
    counts.set(ch, next);
  }
  return true;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: ['anagram', 'nagaram'], inputDisplay: 's = "anagram", t = "nagaram"', expected: true, expectedDisplay: 'true' },
      { id: 2, label: 'Case 2', args: ['rat', 'car'], inputDisplay: 's = "rat", t = "car"', expected: false, expectedDisplay: 'false' },
      { id: 3, label: 'Case 3', args: ['a', 'ab'], inputDisplay: 's = "a", t = "ab"', expected: false, expectedDisplay: 'false' },
      { id: 4, label: 'Case 4', args: ['listen', 'silent'], inputDisplay: 's = "listen", t = "silent"', expected: true, expectedDisplay: 'true' },
    ],
    xpReward: 60,
  },
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'M',
    acceptance: 69,
    status: 'solved',
    tags: ['hashing', 'string', 'grouping'],
    description: 'Given an array of strings strs, group the anagrams together. You can return the answer in any order.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: strs = ["eat","tea","tan","ate","nat","bat"] Output: [["bat"],["nat","tan"],["ate","eat","tea"]]' },
      { title: 'EXAMPLE 2', text: 'Input: strs = [""] Output: [[""]]' },
    ],
    hints: [
      'Hint 1: Two strings are anagrams if their sorted character strings are identical.',
      'Hint 2: Use the sorted string as the Map key.',
    ],
    pseudocode: `groups = Map
for word in strs:
  key = sort(word)
  groups[key].push(word)
return list of groups.values()`,
    fnName: 'groupAnagrams',
    starterCode: `function groupAnagrams(strs) {
  const groups = new Map();
  for (const word of strs) {
    const key = word.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return Array.from(groups.values());
}`,
    solutionCode: `function groupAnagrams(strs) {
  const groups = new Map();
  for (const word of strs) {
    const key = word.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return Array.from(groups.values());
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], inputDisplay: 'strs = ["eat","tea","tan","ate","nat","bat"]', expected: [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']], expectedDisplay: '[["eat","tea","ate"],["tan","nat"],["bat"]]' },
      { id: 2, label: 'Case 2', args: [['']], inputDisplay: 'strs = [""]', expected: [['']], expectedDisplay: '[[""]]' },
      { id: 3, label: 'Case 3', args: [['a']], inputDisplay: 'strs = ["a"]', expected: [['a']], expectedDisplay: '[["a"]]' },
      { id: 4, label: 'Case 4', args: [['ab', 'ba', 'cd']], inputDisplay: 'strs = ["ab","ba","cd"]', expected: [['ab', 'ba'], ['cd']], expectedDisplay: '[["ab","ba"],["cd"]]' },
    ],
    xpReward: 110,
    compareMode: 'unordered-groups',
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
  // Sort nums, fix one element, and scan with two pointers
  nums.sort((a, b) => a - b);
  const res = [];
  // TODO: return unique triplets summing to 0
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
    compareMode: 'unordered-nested',
  },
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 48,
    status: 'solved',
    tags: ['two-pointers', 'string'],
    description:
      'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: s = "A man, a plan, a canal: Panama" Output: true' },
      { title: 'EXAMPLE 2', text: 'Input: s = "race a car" Output: false' },
    ],
    hints: [
      'Hint 1: Normalize or skip non-alphanumeric chars with left and right pointers.',
      'Hint 2: Compare lowercased characters until left >= right.',
    ],
    pseudocode: `clean = lowercase alphanumeric chars of s
l = 0, r = clean.length - 1
while l < r:
  if clean[l] != clean[r]: return false
  l++; r--
return true`,
    fnName: 'isPalindrome',
    starterCode: `function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let l = 0, r = clean.length - 1;
  while (l < r) {
    if (clean[l++] !== clean[r--]) return false;
  }
  return true;
}`,
    solutionCode: `function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let l = 0, r = clean.length - 1;
  while (l < r) {
    if (clean[l++] !== clean[r--]) return false;
  }
  return true;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: ['A man, a plan, a canal: Panama'], inputDisplay: 's = "A man, a plan, a canal: Panama"', expected: true, expectedDisplay: 'true' },
      { id: 2, label: 'Case 2', args: ['race a car'], inputDisplay: 's = "race a car"', expected: false, expectedDisplay: 'false' },
      { id: 3, label: 'Case 3', args: [' '], inputDisplay: 's = " "', expected: true, expectedDisplay: 'true' },
      { id: 4, label: 'Case 4', args: ['0P'], inputDisplay: 's = "0P"', expected: false, expectedDisplay: 'false' },
    ],
    xpReward: 60,
  },
  {
    id: 'container-with-most-water',
    title: 'Container With Most Water',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'M',
    acceptance: 56,
    status: 'solved',
    tags: ['two-pointers', 'greedy', 'array'],
    description:
      'Given an integer array height of length n, find two lines that together with the x-axis form a container containing the most water.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: height = [1,8,6,2,5,4,8,3,7] Output: 49' },
      { title: 'EXAMPLE 2', text: 'Input: height = [1,1] Output: 1' },
    ],
    hints: [
      'Hint 1: Start with widest container l = 0, r = n - 1.',
      'Hint 2: Always move the pointer pointing to the shorter line.',
    ],
    pseudocode: `l = 0, r = height.length - 1, best = 0
while l < r:
  best = max(best, min(height[l], height[r]) * (r - l))
  if height[l] < height[r]: l++ else r--
return best`,
    fnName: 'maxArea',
    starterCode: `function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}`,
    solutionCode: `function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], inputDisplay: 'height = [1,8,6,2,5,4,8,3,7]', expected: 49, expectedDisplay: '49' },
      { id: 2, label: 'Case 2', args: [[1, 1]], inputDisplay: 'height = [1,1]', expected: 1, expectedDisplay: '1' },
      { id: 3, label: 'Case 3', args: [[4, 3, 2, 1, 4]], inputDisplay: 'height = [4,3,2,1,4]', expected: 16, expectedDisplay: '16' },
      { id: 4, label: 'Case 4', args: [[1, 2, 1]], inputDisplay: 'height = [1,2,1]', expected: 2, expectedDisplay: '2' },
    ],
    xpReward: 110,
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
    // TODO: determine which half is sorted and narrow [lo, hi]
    break;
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
    id: 'binary-search-classic',
    title: 'Binary Search',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'E',
    acceptance: 58,
    status: 'solved',
    tags: ['binary-search', 'array'],
    description: 'Given a sorted array of integers nums and an integer target, return its index or -1 in O(log n) time.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [-1,0,3,5,9,12], target = 9 Output: 4' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [-1,0,3,5,9,12], target = 2 Output: -1' },
    ],
    hints: [
      'Hint 1: Maintain inclusive bounds lo and hi.',
      'Hint 2: Compare nums[mid] with target and shrink half each iteration.',
    ],
    pseudocode: `lo = 0, hi = nums.length - 1
while lo <= hi:
  mid = floor((lo + hi) / 2)
  if nums[mid] == target: return mid
  if nums[mid] < target: lo = mid + 1 else hi = mid - 1
return -1`,
    fnName: 'binarySearch',
    starterCode: `function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    solutionCode: `function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[-1, 0, 3, 5, 9, 12], 9], inputDisplay: 'nums = [-1,0,3,5,9,12], target = 9', expected: 4, expectedDisplay: '4' },
      { id: 2, label: 'Case 2', args: [[-1, 0, 3, 5, 9, 12], 2], inputDisplay: 'nums = [-1,0,3,5,9,12], target = 2', expected: -1, expectedDisplay: '-1' },
      { id: 3, label: 'Case 3', args: [[5], 5], inputDisplay: 'nums = [5], target = 5', expected: 0, expectedDisplay: '0' },
      { id: 4, label: 'Case 4', args: [[2, 5], 5], inputDisplay: 'nums = [2,5], target = 5', expected: 1, expectedDisplay: '1' },
    ],
    xpReward: 60,
  },
  {
    id: 'find-minimum-in-rotated-sorted-array',
    title: 'Find Minimum in Rotated Sorted Array',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 51,
    status: 'solved',
    tags: ['binary-search', 'array'],
    description: 'Given the rotated sorted array nums of unique elements, return the minimum element in O(log n) time.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [3,4,5,1,2] Output: 1' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [4,5,6,7,0,1,2] Output: 0' },
    ],
    hints: [
      'Hint 1: Compare nums[mid] with nums[hi] to know which side contains the pivot.',
      'Hint 2: Loop while lo < hi and return nums[lo].',
    ],
    pseudocode: `lo = 0, hi = nums.length - 1
while lo < hi:
  mid = floor((lo + hi) / 2)
  if nums[mid] > nums[hi]: lo = mid + 1
  else: hi = mid
return nums[lo]`,
    fnName: 'findMin',
    starterCode: `function findMin(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  return nums[lo];
}`,
    solutionCode: `function findMin(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  return nums[lo];
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[3, 4, 5, 1, 2]], inputDisplay: 'nums = [3,4,5,1,2]', expected: 1, expectedDisplay: '1' },
      { id: 2, label: 'Case 2', args: [[4, 5, 6, 7, 0, 1, 2]], inputDisplay: 'nums = [4,5,6,7,0,1,2]', expected: 0, expectedDisplay: '0' },
      { id: 3, label: 'Case 3', args: [[11, 13, 15, 17]], inputDisplay: 'nums = [11,13,15,17]', expected: 11, expectedDisplay: '11' },
      { id: 4, label: 'Case 4', args: [[2, 1]], inputDisplay: 'nums = [2,1]', expected: 1, expectedDisplay: '1' },
    ],
    xpReward: 110,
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
  // TODO: expand right to satisfy all chars in need, then shrink left
  return '';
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
    id: 'product-of-array-except-self',
    title: 'Product of Array Except Self',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 66,
    status: 'solved',
    tags: ['arrays', 'prefix-product'],
    description:
      'Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i], without using division.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [1,2,3,4] Output: [24,12,8,6]' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [-1,1,0,-3,3] Output: [0,0,9,0,0]' },
    ],
    hints: [
      'Hint 1: First pass stores prefix product strictly to the left of i.',
      'Hint 2: Second pass multiplies by suffix product strictly to the right of i.',
    ],
    pseudocode: `ans = array of 1s
prefix = 1; for i in 0..n-1: ans[i] = prefix; prefix *= nums[i]
suffix = 1; for i in n-1..0: ans[i] *= suffix; suffix *= nums[i]
return ans`,
    fnName: 'productExceptSelf',
    starterCode: `function productExceptSelf(nums) {
  const ans = new Array(nums.length).fill(1);
  let prefix = 1;
  for (let i = 0; i < nums.length; i++) {
    ans[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    ans[i] = ans[i] * suffix === 0 ? 0 : ans[i] * suffix;
    suffix *= nums[i];
  }
  return ans;
}`,
    solutionCode: `function productExceptSelf(nums) {
  const ans = new Array(nums.length).fill(1);
  let prefix = 1;
  for (let i = 0; i < nums.length; i++) {
    ans[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    ans[i] = ans[i] * suffix === 0 ? 0 : ans[i] * suffix;
    suffix *= nums[i];
  }
  return ans;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[1, 2, 3, 4]], inputDisplay: 'nums = [1,2,3,4]', expected: [24, 12, 8, 6], expectedDisplay: '[24,12,8,6]' },
      { id: 2, label: 'Case 2', args: [[-1, 1, 0, -3, 3]], inputDisplay: 'nums = [-1,1,0,-3,3]', expected: [0, 0, 9, 0, 0], expectedDisplay: '[0,0,9,0,0]' },
      { id: 3, label: 'Case 3', args: [[2, 3]], inputDisplay: 'nums = [2,3]', expected: [3, 2], expectedDisplay: '[3,2]' },
      { id: 4, label: 'Case 4', args: [[0, 0]], inputDisplay: 'nums = [0,0]', expected: [0, 0], expectedDisplay: '[0,0]' },
    ],
    xpReward: 110,
  },
  {
    id: 'move-zeroes',
    title: 'Move Zeroes',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'E',
    acceptance: 62,
    status: 'solved',
    tags: ['arrays', 'in-place'],
    description:
      'Given an integer array nums, move all 0s to the end while maintaining the relative order of the non-zero elements. Return the updated array.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: nums = [0,1,0,3,12] Output: [1,3,12,0,0]' },
      { title: 'EXAMPLE 2', text: 'Input: nums = [0] Output: [0]' },
    ],
    hints: [
      'Hint 1: Keep a write index for the next non-zero slot.',
      'Hint 2: Swap or fill remaining indices with 0.',
    ],
    pseudocode: `write = 0
for read in 0..nums.length-1:
  if nums[read] != 0:
    swap nums[write] and nums[read]
    write++
return nums`,
    fnName: 'moveZeroes',
    starterCode: `function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
  return nums;
}`,
    solutionCode: `function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
  return nums;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[0, 1, 0, 3, 12]], inputDisplay: 'nums = [0,1,0,3,12]', expected: [1, 3, 12, 0, 0], expectedDisplay: '[1,3,12,0,0]' },
      { id: 2, label: 'Case 2', args: [[0]], inputDisplay: 'nums = [0]', expected: [0], expectedDisplay: '[0]' },
      { id: 3, label: 'Case 3', args: [[1, 2, 3]], inputDisplay: 'nums = [1,2,3]', expected: [1, 2, 3], expectedDisplay: '[1,2,3]' },
      { id: 4, label: 'Case 4', args: [[0, 0, 1]], inputDisplay: 'nums = [0,0,1]', expected: [1, 0, 0], expectedDisplay: '[1,0,0]' },
    ],
    xpReward: 60,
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
  // TODO: use a fixed window of size s1.length and compare char counts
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
  // TODO: shrink window while (windowLen - maxFreq > k)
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
  // TODO: track at most 2 distinct fruit types in window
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
    // TODO: count subarrays with at most \`limit\` distinct numbers
    return 0;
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
  // Unlockable Stage 2: Linked List, Stack, Trees
  {
    id: 'reverse-linked-list',
    title: 'Reverse Linked List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'E',
    acceptance: 76,
    status: 'unsolved',
    tags: ['linked-list', 'pointers'],
    description: 'Given a singly linked list represented as an array of values, reverse the list and return the reversed values.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: head = [1,2,3,4,5] Output: [5,4,3,2,1]' },
      { title: 'EXAMPLE 2', text: 'Input: head = [1,2] Output: [2,1]' },
    ],
    hints: [
      'Hint 1: Track prev, curr, and next pointers while iterating.',
      'Hint 2: Rewire curr.next = prev at each node.',
    ],
    pseudocode: `prev = null, curr = head
while curr != null:
  next = curr.next; curr.next = prev; prev = curr; curr = next`,
    fnName: 'reverseList',
    starterCode: `function reverseList(head) {
  // TODO: reverse the list values
  return head;
}`,
    solutionCode: `function reverseList(head) {
  const res = [];
  for (let i = head.length - 1; i >= 0; i--) res.push(head[i]);
  return res;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[1, 2, 3, 4, 5]], inputDisplay: 'head = [1,2,3,4,5]', expected: [5, 4, 3, 2, 1], expectedDisplay: '[5,4,3,2,1]' },
      { id: 2, label: 'Case 2', args: [[1, 2]], inputDisplay: 'head = [1,2]', expected: [2, 1], expectedDisplay: '[2,1]' },
      { id: 3, label: 'Case 3', args: [[]], inputDisplay: 'head = []', expected: [], expectedDisplay: '[]' },
      { id: 4, label: 'Case 4', args: [[9]], inputDisplay: 'head = [9]', expected: [9], expectedDisplay: '[9]' },
    ],
    xpReward: 80,
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'E',
    acceptance: 41,
    status: 'unsolved',
    tags: ['stack', 'string'],
    description:
      'Given a string s containing just the characters (, ), {, }, [ and ], determine if the input string is valid.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: s = "()[]{}" Output: true' },
      { title: 'EXAMPLE 2', text: 'Input: s = "(]" Output: false' },
    ],
    hints: [
      'Hint 1: Push opening brackets onto a stack.',
      'Hint 2: On a closing bracket, check if the top of the stack matches.',
    ],
    pseudocode: `stack = []
for ch in s:
  if opening: stack.push(ch)
  else if stack.pop() != matchingOpen[ch]: return false
return stack.length == 0`,
    fnName: 'isValid',
    starterCode: `function isValid(s) {
  const stack = [];
  // TODO: match opening and closing brackets
  return false;
}`,
    solutionCode: `function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else if (stack.pop() !== pairs[ch]) {
      return false;
    }
  }
  return stack.length === 0;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: ['()'], inputDisplay: 's = "()"', expected: true, expectedDisplay: 'true' },
      { id: 2, label: 'Case 2', args: ['()[]{}'], inputDisplay: 's = "()[]{}"', expected: true, expectedDisplay: 'true' },
      { id: 3, label: 'Case 3', args: ['(]'], inputDisplay: 's = "(]"', expected: false, expectedDisplay: 'false' },
      { id: 4, label: 'Case 4', args: ['([{}])'], inputDisplay: 's = "([{}])"', expected: true, expectedDisplay: 'true' },
    ],
    xpReward: 80,
  },
  {
    id: 'daily-temperatures',
    title: 'Daily Temperatures',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 66,
    status: 'unsolved',
    tags: ['stack', 'monotonic-stack', 'array'],
    description:
      'Given an array of integers temperatures, return an array answer such that answer[i] is the number of days you have to wait after the ith day to get a warmer temperature.',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: temperatures = [73,74,75,71,69,72,76,73] Output: [1,1,4,2,1,1,0,0]' },
      { title: 'EXAMPLE 2', text: 'Input: temperatures = [30,40,50,60] Output: [1,1,1,0]' },
    ],
    hints: [
      'Hint 1: Maintain a decreasing monotonic stack of day indices.',
      'Hint 2: Whenever current temp > temp[stack.top], pop and record i - prevIdx.',
    ],
    pseudocode: `ans = zeros(n), stack = []
for i in 0..n-1:
  while stack and temps[i] > temps[stack.top]:
    prev = stack.pop(); ans[prev] = i - prev
  stack.push(i)`,
    fnName: 'dailyTemperatures',
    starterCode: `function dailyTemperatures(temperatures) {
  const ans = new Array(temperatures.length).fill(0);
  // TODO: monotonic decreasing stack of indices
  return ans;
}`,
    solutionCode: `function dailyTemperatures(temperatures) {
  const ans = new Array(temperatures.length).fill(0);
  const stack = [];
  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length && temperatures[i] > temperatures[stack[stack.length - 1]]) {
      const prev = stack.pop();
      ans[prev] = i - prev;
    }
    stack.push(i);
  }
  return ans;
}`,
    testCases: [
      { id: 1, label: 'Case 1', args: [[73, 74, 75, 71, 69, 72, 76, 73]], inputDisplay: 'temperatures = [73,74,75,71,69,72,76,73]', expected: [1, 1, 4, 2, 1, 1, 0, 0], expectedDisplay: '[1,1,4,2,1,1,0,0]' },
      { id: 2, label: 'Case 2', args: [[30, 40, 50, 60]], inputDisplay: 'temperatures = [30,40,50,60]', expected: [1, 1, 1, 0], expectedDisplay: '[1,1,1,0]' },
      { id: 3, label: 'Case 3', args: [[30, 60, 90]], inputDisplay: 'temperatures = [30,60,90]', expected: [1, 1, 0], expectedDisplay: '[1,1,0]' },
      { id: 4, label: 'Case 4', args: [[80, 70, 60]], inputDisplay: 'temperatures = [80,70,60]', expected: [0, 0, 0], expectedDisplay: '[0,0,0]' },
    ],
    xpReward: 130,
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    patternId: 'dp',
    patternName: 'DP',
    difficulty: 'E',
    acceptance: 53,
    status: 'unsolved',
    tags: ['dp', 'fibonacci'],
    description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    examples: [
      { title: 'EXAMPLE 1', text: 'Input: n = 2 Output: 2' },
      { title: 'EXAMPLE 2', text: 'Input: n = 3 Output: 3' },
    ],
    hints: [
      'Hint 1: ways(n) = ways(n - 1) + ways(n - 2).',
      'Hint 2: Keep just the last two states in O(1) space.',
    ],
    pseudocode: `if n <= 2 return n
a = 1, b = 2
for i from 3 to n: [a, b] = [b, a + b]
return b`,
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
    testCases: [
      { id: 1, label: 'Case 1', args: [2], inputDisplay: 'n = 2', expected: 2, expectedDisplay: '2' },
      { id: 2, label: 'Case 2', args: [3], inputDisplay: 'n = 3', expected: 3, expectedDisplay: '3' },
      { id: 3, label: 'Case 3', args: [5], inputDisplay: 'n = 5', expected: 8, expectedDisplay: '8' },
      { id: 4, label: 'Case 4', args: [1], inputDisplay: 'n = 1', expected: 1, expectedDisplay: '1' },
    ],
    xpReward: 70,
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
