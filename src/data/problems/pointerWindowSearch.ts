import type { Problem } from '../../types.ts';
import { buildProblem } from './problemBuilder.ts';

export const TWO_POINTERS_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 48,
    status: 'solved',
    tags: ['two-pointers', 'string'],
    description: 'Return true if s is a palindrome after converting uppercase letters to lowercase and removing non-alphanumeric characters.',
    whyPattern: 'Opposite-end pointers compare mirrored characters inward in O(n) time.',
    examples: ['Input: s = "A man, a plan, a canal: Panama" Output: true', 'Input: s = "race a car" Output: false'],
    hints: ['Hint 1: Normalize or skip non-alphanumeric chars with l and r.', 'Hint 2: Return false on first mismatch.'],
    pseudocode: `clean = lowercase alphanumeric chars
l = 0, r = clean.length - 1
while l < r: if clean[l++] != clean[r--] return false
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
    cases: [
      { args: ['A man, a plan, a canal: Panama'], display: 's = "A man, a plan, a canal: Panama"', expected: true },
      { args: ['race a car'], display: 's = "race a car"', expected: false },
      { args: [' '], display: 's = " "', expected: true },
      { args: ['0P'], display: 's = "0P"', expected: false },
      { args: ['Madam, I\'m Adam'], display: 's = "Madam, I\'m Adam"', expected: true, hidden: true },
      { args: ['12321'], display: 's = "12321"', expected: true, hidden: true },
    ],
    xpReward: 60,
  }),
  buildProblem({
    id: 'container-with-most-water',
    title: 'Container With Most Water',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'M',
    acceptance: 56,
    status: 'solved',
    tags: ['two-pointers', 'greedy', 'array'],
    description: 'Find two lines that together with the x-axis form a container holding the maximum amount of water.',
    whyPattern: 'Starting at the widest span and always advancing the shorter wall safely prunes worse widths in O(n).',
    examples: ['Input: height = [1,8,6,2,5,4,8,3,7] Output: 49', 'Input: height = [1,1] Output: 1'],
    hints: ['Hint 1: Start l = 0, r = n - 1.', 'Hint 2: Move whichever side has the smaller height.'],
    pseudocode: `l=0, r=n-1, best=0
while l < r:
  best = max(best, min(h[l], h[r])*(r-l))
  if h[l] < h[r]: l++ else r--`,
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
    cases: [
      { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], display: 'height = [1,8,6,2,5,4,8,3,7]', expected: 49 },
      { args: [[1, 1]], display: 'height = [1,1]', expected: 1 },
      { args: [[4, 3, 2, 1, 4]], display: 'height = [4,3,2,1,4]', expected: 16 },
      { args: [[1, 2, 1]], display: 'height = [1,2,1]', expected: 2 },
      { args: [[2, 3, 4, 5, 18, 17, 6]], display: 'height = [2,3,4,5,18,17,6]', expected: 17, hidden: true },
      { args: [[0, 5, 5]], display: 'height = [0,5,5]', expected: 5, hidden: true },
    ],
    xpReward: 110,
  }),
  buildProblem({
    id: '3sum',
    title: '3Sum',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'M',
    acceptance: 33,
    tags: ['two-pointers', 'sorting', 'array'],
    description: 'Return all unique triplets [nums[i], nums[j], nums[k]] in nums such that their sum equals 0.',
    whyPattern: 'Sorting + fixing one anchor reduces 3Sum to linear sorted Two Pointers for the remaining pair.',
    examples: ['Input: nums = [-1,0,1,2,-1,-4] Output: [[-1,-1,2],[-1,0,1]]', 'Input: nums = [0,1,1] Output: []'],
    hints: ['Hint 1: Sort nums first.', 'Hint 2: Skip duplicate anchors and duplicate left/right values.'],
    pseudocode: `sort nums
for i in 0..n-3:
  skip dup i; l=i+1, r=n-1
  while l < r: check sum vs 0 and skip dup pairs`,
    fnName: 'threeSum',
    starterCode: `function threeSum(nums) {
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
    cases: [
      { args: [[-1, 0, 1, 2, -1, -4]], display: 'nums = [-1,0,1,2,-1,-4]', expected: [[-1, -1, 2], [-1, 0, 1]] },
      { args: [[0, 1, 1]], display: 'nums = [0,1,1]', expected: [] },
      { args: [[0, 0, 0]], display: 'nums = [0,0,0]', expected: [[0, 0, 0]] },
      { args: [[-2, 0, 1, 1, 2]], display: 'nums = [-2,0,1,1,2]', expected: [[-2, 0, 2], [-2, 1, 1]] },
      { args: [[-1, 0, 1, 0]], display: 'nums = [-1,0,1,0]', expected: [[-1, 0, 1]], hidden: true },
      { args: [[1, 2, -2, -1]], display: 'nums = [1,2,-2,-1]', expected: [], hidden: true },
    ],
    xpReward: 130,
    compareMode: 'unordered-nested',
  }),
  buildProblem({
    id: 'two-sum-ii-input-array-is-sorted',
    title: 'Two Sum II - Input Array Is Sorted',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'M',
    acceptance: 62,
    tags: ['two-pointers', 'sorted-array'],
    description: 'Given a 1-indexed sorted array numbers, return [index1, index2] of the two numbers adding up to target.',
    whyPattern: 'Monotonicity of a sorted array lets opposite pointers converge in O(n) time and O(1) space.',
    examples: ['Input: numbers = [2,7,11,15], target = 9 Output: [1,2]', 'Input: numbers = [2,3,4], target = 6 Output: [1,3]'],
    hints: ['Hint 1: Sum too small -> l++; sum too large -> r--.', 'Hint 2: Return 1-based indices [l + 1, r + 1].'],
    pseudocode: `l=0, r=n-1
while l < r: sum = numbers[l]+numbers[r]; adjust l or r`,
    fnName: 'twoSumSorted',
    starterCode: `function twoSumSorted(numbers, target) {
  // TODO: return 1-based indices [i1, i2]
  return [];
}`,
    solutionCode: `function twoSumSorted(numbers, target) {
  let l = 0, r = numbers.length - 1;
  while (l < r) {
    const s = numbers[l] + numbers[r];
    if (s === target) return [l + 1, r + 1];
    if (s < target) l++;
    else r--;
  }
  return [];
}`,
    cases: [
      { args: [[2, 7, 11, 15], 9], display: 'numbers = [2,7,11,15], target = 9', expected: [1, 2] },
      { args: [[2, 3, 4], 6], display: 'numbers = [2,3,4], target = 6', expected: [1, 3] },
      { args: [[-1, 0], -1], display: 'numbers = [-1,0], target = -1', expected: [1, 2] },
      { args: [[5, 25, 75], 100], display: 'numbers = [5,25,75], target = 100', expected: [2, 3] },
      { args: [[1, 2, 3, 4, 4, 9], 8], display: 'numbers = [1,2,3,4,4,9], target = 8', expected: [4, 5], hidden: true },
      { args: [[-10, -3, 0, 5, 12], 2], display: 'numbers = [-10,-3,0,5,12], target = 2', expected: [1, 5], hidden: true },
    ],
  }),
  buildProblem({
    id: 'squares-of-a-sorted-array',
    title: 'Squares of a Sorted Array',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 73,
    tags: ['two-pointers', 'sorting'],
    description: 'Given an integer array nums sorted in non-decreasing order, return an array of the squares of each number sorted ascending.',
    whyPattern: 'Largest squares lie at either extreme (most negative or most positive), so two outer pointers fill the result from the back in O(n).',
    examples: ['Input: nums = [-4,-1,0,3,10] Output: [0,1,9,16,100]', 'Input: nums = [-7,-3,2,3,11] Output: [4,9,9,49,121]'],
    hints: ['Hint 1: Compare Math.abs(nums[l]) vs Math.abs(nums[r]).', 'Hint 2: Write the larger square at pos from n - 1 down to 0.'],
    pseudocode: `l=0, r=n-1, pos=n-1
while l <= r: put larger square at res[pos--]`,
    fnName: 'sortedSquares',
    starterCode: `function sortedSquares(nums) {
  // TODO: fill result from largest square at ends inward
  return [];
}`,
    solutionCode: `function sortedSquares(nums) {
  const n = nums.length;
  const res = new Array(n);
  let l = 0, r = n - 1, pos = n - 1;
  while (l <= r) {
    const ls = nums[l] * nums[l];
    const rs = nums[r] * nums[r];
    if (ls > rs) {
      res[pos--] = ls;
      l++;
    } else {
      res[pos--] = rs;
      r--;
    }
  }
  return res;
}`,
    cases: [
      { args: [[-4, -1, 0, 3, 10]], display: 'nums = [-4,-1,0,3,10]', expected: [0, 1, 9, 16, 100] },
      { args: [[-7, -3, 2, 3, 11]], display: 'nums = [-7,-3,2,3,11]', expected: [4, 9, 9, 49, 121] },
      { args: [[0]], display: 'nums = [0]', expected: [0] },
      { args: [[-5, -3, -1]], display: 'nums = [-5,-3,-1]', expected: [1, 9, 25] },
      { args: [[1, 2, 3]], display: 'nums = [1,2,3]', expected: [1, 4, 9], hidden: true },
      { args: [[-2, 0, 2]], display: 'nums = [-2,0,2]', expected: [0, 4, 4], hidden: true },
    ],
  }),
  buildProblem({
    id: 'remove-duplicates-from-sorted-array',
    title: 'Remove Duplicates from Sorted Array',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 58,
    tags: ['two-pointers', 'in-place'],
    description: 'Given a sorted integer array nums, return the number of unique elements k (with the first k elements holding unique values).',
    whyPattern: 'Slow-fast pointers overwrite duplicates in-place in a single O(n) pass.',
    examples: ['Input: nums = [1,1,2] Output: 2', 'Input: nums = [0,0,1,1,1,2,2,3,3,4] Output: 5'],
    hints: ['Hint 1: Slow pointer tracks last unique index.', 'Hint 2: Advance slow when nums[fast] !== nums[slow].'],
    pseudocode: `if !nums.length return 0
slow = 0
for fast in 1..n-1: if nums[fast] != nums[slow]: nums[++slow] = nums[fast]
return slow + 1`,
    fnName: 'removeDuplicates',
    starterCode: `function removeDuplicates(nums) {
  // TODO: return unique count using slow/fast pointers
  return 0;
}`,
    solutionCode: `function removeDuplicates(nums) {
  if (!nums.length) return 0;
  let slow = 0;
  for (let fast = 1; fast < nums.length; fast++) {
    if (nums[fast] !== nums[slow]) {
      nums[++slow] = nums[fast];
    }
  }
  return slow + 1;
}`,
    cases: [
      { args: [[1, 1, 2]], display: 'nums = [1,1,2]', expected: 2 },
      { args: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], display: 'nums = [0,0,1,1,1,2,2,3,3,4]', expected: 5 },
      { args: [[1]], display: 'nums = [1]', expected: 1 },
      { args: [[]], display: 'nums = []', expected: 0 },
      { args: [[2, 2, 2, 2]], display: 'nums = [2,2,2,2]', expected: 1, hidden: true },
      { args: [[-3, -1, 0, 0, 2]], display: 'nums = [-3,-1,0,0,2]', expected: 4, hidden: true },
    ],
  }),
  buildProblem({
    id: 'reverse-string',
    title: 'Reverse String',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 79,
    tags: ['two-pointers', 'string'],
    description: 'Reverse the input array of characters s in-place and return it.',
    whyPattern: 'Swapping symmetric left and right indices reverses in O(n) time and O(1) extra space.',
    examples: ['Input: s = ["h","e","l","l","o"] Output: ["o","l","l","e","h"]', 'Input: s = ["H","a","n","n","a","h"] Output: ["h","a","n","n","a","H"]'],
    hints: ['Hint 1: Swap s[l] and s[r] while l < r.', 'Hint 2: Increment l and decrement r.'],
    pseudocode: `l=0, r=s.length-1; while l < r: swap(s[l++], s[r--])`,
    fnName: 'reverseString',
    starterCode: `function reverseString(s) {
  // TODO: swap symmetric characters in-place
  return s;
}`,
    solutionCode: `function reverseString(s) {
  let l = 0, r = s.length - 1;
  while (l < r) {
    [s[l], s[r]] = [s[r], s[l]];
    l++; r--;
  }
  return s;
}`,
    cases: [
      { args: [['h', 'e', 'l', 'l', 'o']], display: 's = ["h","e","l","l","o"]', expected: ['o', 'l', 'l', 'e', 'h'] },
      { args: [['H', 'a', 'n', 'n', 'a', 'h']], display: 's = ["H","a","n","n","a","h"]', expected: ['h', 'a', 'n', 'n', 'a', 'H'] },
      { args: [['a']], display: 's = ["a"]', expected: ['a'] },
      { args: [['a', 'b']], display: 's = ["a","b"]', expected: ['b', 'a'] },
      { args: [[]], display: 's = []', expected: [], hidden: true },
      { args: [['x', 'y', 'z']], display: 's = ["x","y","z"]', expected: ['z', 'y', 'x'], hidden: true },
    ],
  }),
  buildProblem({
    id: 'sort-colors',
    title: 'Sort Colors',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'M',
    acceptance: 65,
    tags: ['two-pointers', 'dutch-national-flag'],
    description: 'Sort an array nums containing only 0, 1, and 2 in-place in a single pass and return it.',
    whyPattern: 'Three pointers (low, mid, high) partition 0s left, 1s middle, and 2s right in one O(n) pass.',
    examples: ['Input: nums = [2,0,2,1,1,0] Output: [0,0,1,1,2,2]', 'Input: nums = [2,0,1] Output: [0,1,2]'],
    hints: ['Hint 1: Swap 0s to low++ and advance mid++.', 'Hint 2: Swap 2s to high-- without advancing mid (recheck swapped value).'],
    pseudocode: `low=0, mid=0, high=n-1
while mid <= high:
  if 0: swap(low++, mid++)
  elif 1: mid++
  else: swap(mid, high--)`,
    fnName: 'sortColors',
    starterCode: `function sortColors(nums) {
  // TODO: Dutch National Flag 3-way partition
  return nums;
}`,
    solutionCode: `function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++; mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else {
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--;
    }
  }
  return nums;
}`,
    cases: [
      { args: [[2, 0, 2, 1, 1, 0]], display: 'nums = [2,0,2,1,1,0]', expected: [0, 0, 1, 1, 2, 2] },
      { args: [[2, 0, 1]], display: 'nums = [2,0,1]', expected: [0, 1, 2] },
      { args: [[0]], display: 'nums = [0]', expected: [0] },
      { args: [[2, 2, 0, 0]], display: 'nums = [2,2,0,0]', expected: [0, 0, 2, 2] },
      { args: [[1, 1, 1]], display: 'nums = [1,1,1]', expected: [1, 1, 1], hidden: true },
      { args: [[1, 2, 0]], display: 'nums = [1,2,0]', expected: [0, 1, 2], hidden: true },
    ],
  }),
  buildProblem({
    id: 'trapping-rain-water',
    title: 'Trapping Rain Water',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'H',
    acceptance: 63,
    tags: ['two-pointers', 'prefix-max'],
    description: 'Given n non-negative integers representing an elevation map, compute how much water it can trap after raining.',
    whyPattern: 'Maintaining leftMax and rightMax with converging pointers resolves the limiting wall at O(1) extra space.',
    examples: ['Input: height = [0,1,0,2,1,0,1,3,2,1,2,1] Output: 6', 'Input: height = [4,2,0,3,2,5] Output: 9'],
    hints: ['Hint 1: Process whichever side has smaller current height.', 'Hint 2: Trapped water on that side equals maxSoFar - height[ptr].'],
    pseudocode: `l=0, r=n-1, lMax=0, rMax=0, water=0
while l < r:
  if h[l] < h[r]: lMax = max(lMax, h[l]); water += lMax - h[l++]
  else: rMax = max(rMax, h[r]); water += rMax - h[r--]`,
    fnName: 'trap',
    starterCode: `function trap(height) {
  // TODO: accumulate trapped water using converging pointers
  return 0;
}`,
    solutionCode: `function trap(height) {
  let l = 0, r = height.length - 1, lMax = 0, rMax = 0, water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      lMax = Math.max(lMax, height[l]);
      water += lMax - height[l++];
    } else {
      rMax = Math.max(rMax, height[r]);
      water += rMax - height[r--];
    }
  }
  return water;
}`,
    cases: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], display: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], display: 'height = [4,2,0,3,2,5]', expected: 9 },
      { args: [[1, 2, 3]], display: 'height = [1,2,3]', expected: 0 },
      { args: [[]], display: 'height = []', expected: 0 },
      { args: [[3, 0, 3]], display: 'height = [3,0,3]', expected: 3, hidden: true },
      { args: [[5, 2, 1, 2, 1, 5]], display: 'height = [5,2,1,2,1,5]', expected: 14, hidden: true },
    ],
  }),
  buildProblem({
    id: 'is-subsequence',
    title: 'Is Subsequence',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 48,
    tags: ['two-pointers', 'string'],
    description: 'Return true if s is a subsequence of t (preserving relative order of characters).',
    whyPattern: 'Advancing pointer i on match while pointer j scans t verifies subsequence in O(|t|) time.',
    examples: ['Input: s = "abc", t = "ahbgdc" Output: true', 'Input: s = "axc", t = "ahbgdc" Output: false'],
    hints: ['Hint 1: Advance i only when s[i] === t[j].', 'Hint 2: Return i === s.length at the end.'],
    pseudocode: `i=0; for j in 0..t.length-1: if s[i] == t[j]: i++
return i == s.length`,
    fnName: 'isSubsequence',
    starterCode: `function isSubsequence(s, t) {
  // TODO: match characters greedily with two pointers
  return false;
}`,
    solutionCode: `function isSubsequence(s, t) {
  let i = 0;
  for (let j = 0; j < t.length && i < s.length; j++) {
    if (s[i] === t[j]) i++;
  }
  return i === s.length;
}`,
    cases: [
      { args: ['abc', 'ahbgdc'], display: 's = "abc", t = "ahbgdc"', expected: true },
      { args: ['axc', 'ahbgdc'], display: 's = "axc", t = "ahbgdc"', expected: false },
      { args: ['', 'ahbgdc'], display: 's = "", t = "ahbgdc"', expected: true },
      { args: ['b', 'abc'], display: 's = "b", t = "abc"', expected: true },
      { args: ['acb', 'ahbgdc'], display: 's = "acb", t = "ahbgdc"', expected: false, hidden: true },
      { args: ['a', ''], display: 's = "a", t = ""', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'valid-palindrome-ii',
    title: 'Valid Palindrome II',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 42,
    tags: ['two-pointers', 'string'],
    description: 'Given a string s, return true if s can become a palindrome after deleting at most one character.',
    whyPattern: 'On the first mismatch (l, r), branching to check either [l+1..r] or [l..r-1] resolves in O(n).',
    examples: ['Input: s = "aba" Output: true', 'Input: s = "abca" Output: true'],
    hints: ['Hint 1: Write a helper check(l, r) for exact palindrome.', 'Hint 2: On mismatch, return check(l+1, r) || check(l, r-1).'],
    pseudocode: `while l < r:
  if s[l] != s[r]: return isPal(l+1, r) || isPal(l, r-1)
  l++; r--`,
    fnName: 'validPalindrome',
    starterCode: `function validPalindrome(s) {
  // TODO: allow skipping at most one mismatched character
  return false;
}`,
    solutionCode: `function validPalindrome(s) {
  const isPal = (l, r) => {
    while (l < r) {
      if (s[l++] !== s[r--]) return false;
    }
    return true;
  };
  let l = 0, r = s.length - 1;
  while (l < r) {
    if (s[l] !== s[r]) return isPal(l + 1, r) || isPal(l, r - 1);
    l++; r--;
  }
  return true;
}`,
    cases: [
      { args: ['aba'], display: 's = "aba"', expected: true },
      { args: ['abca'], display: 's = "abca"', expected: true },
      { args: ['abc'], display: 's = "abc"', expected: false },
      { args: ['deeee'], display: 's = "deeee"', expected: true },
      { args: ['aguokepatgbnvfqmgmlcupuufxoohdfpgjdmysgvhmvffcnqxjjxqncffvmhvgsymdjgpfdhooxfuupuculmgmqfvnbgtapekouga'], display: 's = long near-palindrome', expected: true, hidden: true },
      { args: ['abcdef'], display: 's = "abcdef"', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: '4sum',
    title: '4Sum',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'M',
    acceptance: 37,
    tags: ['two-pointers', 'sorting'],
    description: 'Given an array nums and target, return all unique quadruplets [a,b,c,d] such that a+b+c+d == target.',
    whyPattern: 'Fixing two outer loops over a sorted array leaves a standard O(n) Two Pointers inner pair search.',
    examples: ['Input: nums = [1,0,-1,0,-2,2], target = 0 Output: [[-2,-1,1,2],[-2,0,0,2],[-1,0,0,1]]', 'Input: nums = [2,2,2,2,2], target = 8 Output: [[2,2,2,2]]'],
    hints: ['Hint 1: Sort nums and skip duplicate values at i, j, l, r.', 'Hint 2: Use converging pointers for indices l = j + 1 and r = n - 1.'],
    pseudocode: `sort nums; loop i, loop j > i:
  two pointers l=j+1, r=n-1 matching target`,
    fnName: 'fourSum',
    starterCode: `function fourSum(nums, target) {
  // TODO: return unique quadruplets summing to target
  return [];
}`,
    solutionCode: `function fourSum(nums, target) {
  nums.sort((a, b) => a - b);
  const res = [];
  const n = nums.length;
  for (let i = 0; i < n - 3; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    for (let j = i + 1; j < n - 2; j++) {
      if (j > i + 1 && nums[j] === nums[j - 1]) continue;
      let l = j + 1, r = n - 1;
      while (l < r) {
        const s = nums[i] + nums[j] + nums[l] + nums[r];
        if (s === target) {
          res.push([nums[i], nums[j], nums[l], nums[r]]);
          while (l < r && nums[l] === nums[l + 1]) l++;
          while (l < r && nums[r] === nums[r - 1]) r--;
          l++; r--;
        } else if (s < target) l++;
        else r--;
      }
    }
  }
  return res;
}`,
    cases: [
      { args: [[1, 0, -1, 0, -2, 2], 0], display: 'nums = [1,0,-1,0,-2,2], target = 0', expected: [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]] },
      { args: [[2, 2, 2, 2, 2], 8], display: 'nums = [2,2,2,2,2], target = 8', expected: [[2, 2, 2, 2]] },
      { args: [[0, 0, 0], 0], display: 'nums = [0,0,0], target = 0', expected: [] },
      { args: [[-3, -1, 0, 2, 4, 5], 2], display: 'nums = [-3,-1,0,2,4,5], target = 2', expected: [[-3, -1, 2, 4]] },
      { args: [[-2, -1, 1, 2], 0], display: 'nums = [-2,-1,1,2], target = 0', expected: [[-2, -1, 1, 2]], hidden: true },
      { args: [[1, 1, 1, 1], 5], display: 'nums = [1,1,1,1], target = 5', expected: [], hidden: true },
    ],
    compareMode: 'unordered-nested',
  }),
  buildProblem({
    id: 'boats-to-save-people',
    title: 'Boats to Save People',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'M',
    acceptance: 59,
    tags: ['two-pointers', 'greedy'],
    description: 'Each boat holds at most 2 people with combined weight <= limit. Return minimum boats to carry everyone.',
    whyPattern: 'Sorting weights lets us greedily pair the lightest person with the heaviest person via two converging pointers.',
    examples: ['Input: people = [1,2], limit = 3 Output: 1', 'Input: people = [3,2,2,1], limit = 3 Output: 3'],
    hints: ['Hint 1: Sort people ascending.', 'Hint 2: If people[l] + people[r] <= limit, advance l++; always decrement r-- and count +1 boat.'],
    pseudocode: `sort people; l=0, r=n-1, boats=0
while l <= r:
  if people[l] + people[r] <= limit: l++
  r--; boats++`,
    fnName: 'numRescueBoats',
    starterCode: `function numRescueBoats(people, limit) {
  // TODO: pair lightest and heaviest people with two pointers
  return 0;
}`,
    solutionCode: `function numRescueBoats(people, limit) {
  people.sort((a, b) => a - b);
  let l = 0, r = people.length - 1, boats = 0;
  while (l <= r) {
    if (people[l] + people[r] <= limit) l++;
    r--;
    boats++;
  }
  return boats;
}`,
    cases: [
      { args: [[1, 2], 3], display: 'people = [1,2], limit = 3', expected: 1 },
      { args: [[3, 2, 2, 1], 3], display: 'people = [3,2,2,1], limit = 3', expected: 3 },
      { args: [[3, 5, 3, 4], 5], display: 'people = [3,5,3,4], limit = 5', expected: 4 },
      { args: [[5], 5], display: 'people = [5], limit = 5', expected: 1 },
      { args: [[2, 4], 5], display: 'people = [2,4], limit = 5', expected: 2, hidden: true },
      { args: [[1, 1, 1, 1], 2], display: 'people = [1,1,1,1], limit = 2', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'remove-element',
    title: 'Remove Element',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 58,
    tags: ['two-pointers', 'in-place'],
    description: 'Given nums and val, remove all occurrences of val in-place and return the count k of remaining elements.',
    whyPattern: 'Write pointer copies only non-val elements forward in a single O(n) pass.',
    examples: ['Input: nums = [3,2,2,3], val = 3 Output: 2', 'Input: nums = [0,1,2,2,3,0,4,2], val = 2 Output: 5'],
    hints: ['Hint 1: Maintain write = 0.', 'Hint 2: Copy nums[i] when nums[i] !== val.'],
    pseudocode: `k = 0; for x in nums: if x != val: nums[k++] = x; return k`,
    fnName: 'removeElement',
    starterCode: `function removeElement(nums, val) {
  // TODO: filter out val in-place and return new length
  return 0;
}`,
    solutionCode: `function removeElement(nums, val) {
  let k = 0;
  for (const x of nums) {
    if (x !== val) nums[k++] = x;
  }
  return k;
}`,
    cases: [
      { args: [[3, 2, 2, 3], 3], display: 'nums = [3,2,2,3], val = 3', expected: 2 },
      { args: [[0, 1, 2, 2, 3, 0, 4, 2], 2], display: 'nums = [0,1,2,2,3,0,4,2], val = 2', expected: 5 },
      { args: [[], 0], display: 'nums = [], val = 0', expected: 0 },
      { args: [[1, 1, 1], 1], display: 'nums = [1,1,1], val = 1', expected: 0 },
      { args: [[4, 5], 6], display: 'nums = [4,5], val = 6', expected: 2, hidden: true },
      { args: [[2], 3], display: 'nums = [2], val = 3', expected: 1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'backspace-string-compare',
    title: 'Backspace String Compare',
    patternId: 'two-pointers',
    patternName: 'Two Pointers',
    difficulty: 'E',
    acceptance: 49,
    tags: ['two-pointers', 'string'],
    description: 'Given two strings s and t where # means a backspace character, return true if they are equal after typing.',
    whyPattern: 'Walking backwards with two pointers skips deleted characters in O(1) extra space.',
    examples: ['Input: s = "ab#c", t = "ad#c" Output: true', 'Input: s = "ab##", t = "c#d#" Output: true'],
    hints: ['Hint 1: Iterate from right to left counting # skips.', 'Hint 2: Compare next surviving characters at i and j.'],
    pseudocode: `i=s.length-1, j=t.length-1
skip backspaces backwards in both strings and compare chars`,
    fnName: 'backspaceCompare',
    starterCode: `function backspaceCompare(s, t) {
  // TODO: compare strings backward skipping '#' backspaces
  return false;
}`,
    solutionCode: `function backspaceCompare(s, t) {
  let i = s.length - 1, j = t.length - 1;
  let skipS = 0, skipT = 0;
  while (i >= 0 || j >= 0) {
    while (i >= 0) {
      if (s[i] === '#') { skipS++; i--; }
      else if (skipS > 0) { skipS--; i--; }
      else break;
    }
    while (j >= 0) {
      if (t[j] === '#') { skipT++; j--; }
      else if (skipT > 0) { skipT--; j--; }
      else break;
    }
    if (i >= 0 !== j >= 0) return false;
    if (i >= 0 && j >= 0 && s[i] !== t[j]) return false;
    i--; j--;
  }
  return true;
}`,
    cases: [
      { args: ['ab#c', 'ad#c'], display: 's = "ab#c", t = "ad#c"', expected: true },
      { args: ['ab##', 'c#d#'], display: 's = "ab##", t = "c#d#"', expected: true },
      { args: ['a#c', 'b'], display: 's = "a#c", t = "b"', expected: false },
      { args: ['a##c', '#a#c'], display: 's = "a##c", t = "#a#c"', expected: true },
      { args: ['bxj##tw', 'bxo#j##tw'], display: 's = "bxj##tw", t = "bxo#j##tw"', expected: true, hidden: true },
      { args: ['abc#', 'ab'], display: 's = "abc#", t = "ab"', expected: true, hidden: true },
    ],
  }),
];

export const SLIDING_WINDOW_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'longest-substring-without-repeating',
    title: 'Longest Substring Without Repeating Characters',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 34,
    status: 'resume',
    tags: ['sliding-window', 'hash-set', 'string'],
    description: 'Given a string s, find the length of the longest substring that contains no repeating characters.',
    whyPattern: 'Maintaining a unique-character window [left..right] lets us expand and shrink in one O(n) pass.',
    examples: ['Input: s = "abcabcbb" Output: 3 (abc)', 'Input: s = "pwwkew" Output: 3 (wke)'],
    hints: [
      'Hint 1: What do you need to track about the current window?',
      'Hint 2: When a repeat appears, move the left pointer with a while loop, not an if.',
    ],
    pseudocode: `seen = empty Set; left = 0, best = 0
for right in 0..s.length-1:
  while s[right] in seen: seen.delete(s[left++])
  seen.add(s[right]); best = max(best, right - left + 1)
return best`,
    fnName: 'lengthOfLongestSubstring',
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
    cases: [
      { args: ['abcabcbb'], display: 's = "abcabcbb"', expected: 3, initialStatus: 'pass' },
      { args: ['bbbbb'], display: 's = "bbbbb"', expected: 1, initialStatus: 'pass' },
      { args: ['pwwkew'], display: 's = "pwwkew"', expected: 3, initialStatus: 'fail' },
      { args: ['abba'], display: 's = "abba"', expected: 2, initialStatus: 'idle' },
      { args: [''], display: 's = ""', expected: 0, hidden: true },
      { args: ['dvdf'], display: 's = "dvdf"', expected: 3, hidden: true },
    ],
    xpReward: 120,
  }),
  buildProblem({
    id: 'maximum-average-subarray-i',
    title: 'Maximum Average Subarray I',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'E',
    acceptance: 46,
    status: 'solved',
    tags: ['sliding-window', 'fixed-window', 'array'],
    description: 'Find a contiguous subarray of length k with the maximum average value and return this value.',
    whyPattern: 'A fixed-size sliding window updates the sum in O(1) per slide by adding incoming and subtracting outgoing.',
    examples: ['Input: nums = [1,12,-5,-6,50,3], k = 4 Output: 12.75', 'Input: nums = [5], k = 1 Output: 5'],
    hints: ['Hint 1: Maintain a fixed-size window sum of length k.', 'Hint 2: Slide by adding nums[i] and subtracting nums[i - k].'],
    pseudocode: `sum = sum(nums[0..k-1]); best = sum
for i in k..n-1: sum += nums[i] - nums[i-k]; best = max(best, sum)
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
    cases: [
      { args: [[1, 12, -5, -6, 50, 3], 4], display: 'nums = [1,12,-5,-6,50,3], k = 4', expected: 12.75 },
      { args: [[5], 1], display: 'nums = [5], k = 1', expected: 5 },
      { args: [[0, 4, 0, 3, 2], 1], display: 'nums = [0,4,0,3,2], k = 1', expected: 4 },
      { args: [[-1, -2, -3, -4], 2], display: 'nums = [-1,-2,-3,-4], k = 2', expected: -1.5 },
      { args: [[7, 4, 5, 8, 8, 3, 9, 8, 7, 6], 7], display: 'nums = 10 items, k = 7', expected: 7, hidden: true },
      { args: [[3, 3, 3], 3], display: 'nums = [3,3,3], k = 3', expected: 3, hidden: true },
    ],
    xpReward: 70,
  }),
  buildProblem({
    id: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'E',
    acceptance: 54,
    status: 'solved',
    tags: ['sliding-window', 'greedy'],
    description: 'Given prices[i] on day i, return the maximum profit from one buy followed by one sell.',
    whyPattern: 'Tracking the cheapest buy price as the left edge and current day as right edge solves in one O(n) pass.',
    examples: ['Input: prices = [7,1,5,3,6,4] Output: 5', 'Input: prices = [7,6,4,3,1] Output: 0'],
    hints: ['Hint 1: Track minPrice seen so far.', 'Hint 2: Update best = max(best, p - minPrice).'],
    pseudocode: `minPrice = Infinity, best = 0
for p in prices: minPrice = min(minPrice, p); best = max(best, p - minPrice)`,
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
    cases: [
      { args: [[7, 1, 5, 3, 6, 4]], display: 'prices = [7,1,5,3,6,4]', expected: 5 },
      { args: [[7, 6, 4, 3, 1]], display: 'prices = [7,6,4,3,1]', expected: 0 },
      { args: [[2, 4, 1]], display: 'prices = [2,4,1]', expected: 2 },
      { args: [[1, 2]], display: 'prices = [1,2]', expected: 1 },
      { args: [[3, 8, 1, 9]], display: 'prices = [3,8,1,9]', expected: 8, hidden: true },
      { args: [[5]], display: 'prices = [5]', expected: 0, hidden: true },
    ],
    xpReward: 70,
  }),
  buildProblem({
    id: 'contains-duplicate-ii',
    title: 'Contains Duplicate II',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'E',
    acceptance: 45,
    status: 'solved',
    tags: ['sliding-window', 'hash-set'],
    description: 'Return true if there exist distinct indices i and j such that nums[i] == nums[j] and abs(i - j) <= k.',
    whyPattern: 'Maintaining a sliding HashSet of width at most k checks duplicates within distance k in O(n).',
    examples: ['Input: nums = [1,2,3,1], k = 3 Output: true', 'Input: nums = [1,2,3,1,2,3], k = 2 Output: false'],
    hints: ['Hint 1: Keep Set of at most k items.', 'Hint 2: Evict nums[i - k] when window.size > k.'],
    pseudocode: `win = Set
for i in 0..n-1:
  if win.has(nums[i]) return true
  win.add(nums[i]); if win.size > k: win.delete(nums[i - k])`,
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
    cases: [
      { args: [[1, 2, 3, 1], 3], display: 'nums = [1,2,3,1], k = 3', expected: true },
      { args: [[1, 0, 1, 1], 1], display: 'nums = [1,0,1,1], k = 1', expected: true },
      { args: [[1, 2, 3, 1, 2, 3], 2], display: 'nums = [1,2,3,1,2,3], k = 2', expected: false },
      { args: [[99, 99], 2], display: 'nums = [99,99], k = 2', expected: true },
      { args: [[1, 2, 1], 0], display: 'nums = [1,2,1], k = 0', expected: false, hidden: true },
      { args: [[4, 1, 2, 3, 1, 5], 3], display: 'nums = [4,1,2,3,1,5], k = 3', expected: true, hidden: true },
    ],
    xpReward: 70,
  }),
  buildProblem({
    id: 'minimum-window-substring',
    title: 'Minimum Window Substring',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'H',
    acceptance: 41,
    tags: ['sliding-window', 'hash-map', 'string'],
    description: 'Return the minimum window substring of s containing every character in t (including duplicates), or "".',
    whyPattern: 'Expand right until all character counts in t are satisfied, then greedily shrink left to minimize window length.',
    examples: ['Input: s = "ADOBECODEBANC", t = "ABC" Output: "BANC"', 'Input: s = "a", t = "aa" Output: ""'],
    hints: ['Hint 1: Track required char counts and how many unique chars are satisfied.', 'Hint 2: While satisfied == need.size, shrink left and record best slice.'],
    pseudocode: `need = freq(t); have = 0, left = 0
for right in 0..n-1:
  add s[right]; update have
  while have == need.size: update best; remove s[left++]`,
    fnName: 'minWindow',
    starterCode: `function minWindow(s, t) {
  if (!t || s.length < t.length) return '';
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  // TODO: expand right to satisfy need, then shrink left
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
    cases: [
      { args: ['ADOBECODEBANC', 'ABC'], display: 's = "ADOBECODEBANC", t = "ABC"', expected: 'BANC' },
      { args: ['a', 'a'], display: 's = "a", t = "a"', expected: 'a' },
      { args: ['a', 'aa'], display: 's = "a", t = "aa"', expected: '' },
      { args: ['ab', 'b'], display: 's = "ab", t = "b"', expected: 'b' },
      { args: ['aaflslflsldkalskaaa', 'aaa'], display: 's = "aaflslflsldkalskaaa", t = "aaa"', expected: 'aaa', hidden: true },
      { args: ['cabwefgewcwaefgcf', 'cae'], display: 's = "cabwefgewcwaefgcf", t = "cae"', expected: 'cwae', hidden: true },
    ],
    xpReward: 200,
  }),
  buildProblem({
    id: 'permutation-in-string',
    title: 'Permutation in String',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 44,
    tags: ['sliding-window', 'fixed-window', 'string'],
    description: 'Return true if s2 contains any permutation of s1.',
    whyPattern: 'Sliding a fixed window of size s1.length and comparing 26-letter frequency arrays checks permutations in O(n).',
    examples: ['Input: s1 = "ab", s2 = "eidbaooo" Output: true', 'Input: s1 = "ab", s2 = "eidboaoo" Output: false'],
    hints: ['Hint 1: Window size is fixed to s1.length.', 'Hint 2: Compare frequency arrays on every slide.'],
    pseudocode: `if s1.length > s2.length return false
maintain 26-int window counts of length s1.length`,
    fnName: 'checkInclusion',
    starterCode: `function checkInclusion(s1, s2) {
  if (s1.length > s2.length) return false;
  // TODO: fixed-size window frequency match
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
    cases: [
      { args: ['ab', 'eidbaooo'], display: 's1 = "ab", s2 = "eidbaooo"', expected: true },
      { args: ['ab', 'eidboaoo'], display: 's1 = "ab", s2 = "eidboaoo"', expected: false },
      { args: ['adc', 'dcda'], display: 's1 = "adc", s2 = "dcda"', expected: true },
      { args: ['hello', 'ooolleoooleh'], display: 's1 = "hello", s2 = "ooolleoooleh"', expected: false },
      { args: ['a', 'ab'], display: 's1 = "a", s2 = "ab"', expected: true, hidden: true },
      { args: ['abcd', 'abc'], display: 's1 = "abcd", s2 = "abc"', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'longest-repeating-character-replacement',
    title: 'Longest Repeating Character Replacement',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 53,
    tags: ['sliding-window', 'hash-map', 'string'],
    description: 'Return the length of the longest substring containing the same letter after replacing at most k characters.',
    whyPattern: 'A window stays valid whenever (windowLen - maxFreq <= k); shrinking on violation yields O(n).',
    examples: ['Input: s = "ABAB", k = 2 Output: 4', 'Input: s = "AABABBA", k = 1 Output: 4'],
    hints: ['Hint 1: Replacements needed = (right - left + 1) - maxFreq.', 'Hint 2: Shrink left while replacements needed > k.'],
    pseudocode: `for right in 0..n-1:
  update counts and maxFreq
  while (right - left + 1) - maxFreq > k: decrement counts[s[left++]]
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
    cases: [
      { args: ['ABAB', 2], display: 's = "ABAB", k = 2', expected: 4 },
      { args: ['AABABBA', 1], display: 's = "AABABBA", k = 1', expected: 4 },
      { args: ['AAAA', 0], display: 's = "AAAA", k = 0', expected: 4 },
      { args: ['ABCDE', 1], display: 's = "ABCDE", k = 1', expected: 2 },
      { args: ['BAAA', 0], display: 's = "BAAA", k = 0', expected: 3, hidden: true },
      { args: ['ABBB', 2], display: 's = "ABBB", k = 2', expected: 4, hidden: true },
    ],
    xpReward: 130,
  }),
  buildProblem({
    id: 'fruit-into-baskets',
    title: 'Fruit Into Baskets',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 44,
    tags: ['sliding-window', 'hash-map', 'array'],
    description: 'Return the maximum number of fruits you can pick from a contiguous range with at most 2 distinct fruit types.',
    whyPattern: 'Dynamic sliding window with a frequency Map tracks distinct types and shrinks whenever size > 2.',
    examples: ['Input: fruits = [1,2,1] Output: 3', 'Input: fruits = [1,2,3,2,2] Output: 4'],
    hints: ['Hint 1: Track counts in a Map.', 'Hint 2: Delete keys reaching 0 while shrinking left.'],
    pseudocode: `for right in 0..n-1:
  baskets[fruits[right]]++
  while baskets.size > 2: decrement baskets[fruits[left++]] (delete if 0)`,
    fnName: 'totalFruit',
    starterCode: `function totalFruit(fruits) {
  const baskets = new Map();
  let left = 0, best = 0;
  // TODO: longest window with at most 2 distinct types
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
    cases: [
      { args: [[1, 2, 1]], display: 'fruits = [1,2,1]', expected: 3 },
      { args: [[0, 1, 2, 2]], display: 'fruits = [0,1,2,2]', expected: 3 },
      { args: [[1, 2, 3, 2, 2]], display: 'fruits = [1,2,3,2,2]', expected: 4 },
      { args: [[3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]], display: 'fruits = 11 items', expected: 5 },
      { args: [[1]], display: 'fruits = [1]', expected: 1, hidden: true },
      { args: [[1, 2, 3, 4]], display: 'fruits = [1,2,3,4]', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'subarrays-with-k-different-integers',
    title: 'Subarrays with K Different Integers',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'H',
    acceptance: 63,
    tags: ['sliding-window', 'at-most-k'],
    description: 'Return the number of contiguous subarrays of nums with exactly k distinct integers.',
    whyPattern: 'Exact(k) = atMost(k) - atMost(k - 1) turns a non-monotonic count into two clean sliding windows.',
    examples: ['Input: nums = [1,2,1,2,3], k = 2 Output: 7', 'Input: nums = [1,2,1,3,4], k = 3 Output: 3'],
    hints: ['Hint 1: Write helper atMost(limit).', 'Hint 2: Return atMost(k) - atMost(k - 1).'],
    pseudocode: `return atMost(nums, k) - atMost(nums, k - 1)`,
    fnName: 'subarraysWithKDistinct',
    starterCode: `function subarraysWithKDistinct(nums, k) {
  const atMost = (limit) => {
    // TODO: count subarrays with <= limit distinct values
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
    cases: [
      { args: [[1, 2, 1, 2, 3], 2], display: 'nums = [1,2,1,2,3], k = 2', expected: 7 },
      { args: [[1, 2, 1, 3, 4], 3], display: 'nums = [1,2,1,3,4], k = 3', expected: 3 },
      { args: [[1, 1, 1], 1], display: 'nums = [1,1,1], k = 1', expected: 6 },
      { args: [[1, 2, 3], 2], display: 'nums = [1,2,3], k = 2', expected: 2 },
      { args: [[1, 2], 1], display: 'nums = [1,2], k = 1', expected: 2, hidden: true },
      { args: [[2, 1, 2, 1, 2], 2], display: 'nums = [2,1,2,1,2], k = 2', expected: 10, hidden: true },
    ],
    xpReward: 190,
  }),
  buildProblem({
    id: 'minimum-size-subarray-sum',
    title: 'Minimum Size Subarray Sum',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 48,
    tags: ['sliding-window', 'positive-array'],
    description: 'Given positive integers nums and target, return the minimal length of a subarray whose sum >= target, or 0.',
    whyPattern: 'All values are positive, so expanding right monotonically increases sum and shrinking left minimizes length.',
    examples: ['Input: target = 7, nums = [2,3,1,2,4,3] Output: 2', 'Input: target = 4, nums = [1,4,4] Output: 1'],
    hints: ['Hint 1: Add nums[right] to window sum.', 'Hint 2: While sum >= target, update best and subtract nums[left++].'],
    pseudocode: `left = 0, sum = 0, best = Infinity
for right in 0..n-1:
  sum += nums[right]
  while sum >= target: best = min(best, right - left + 1); sum -= nums[left++]`,
    fnName: 'minSubArrayLen',
    starterCode: `function minSubArrayLen(target, nums) {
  // TODO: shrink window while sum >= target
  return 0;
}`,
    solutionCode: `function minSubArrayLen(target, nums) {
  let left = 0, sum = 0, best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}`,
    cases: [
      { args: [7, [2, 3, 1, 2, 4, 3]], display: 'target = 7, nums = [2,3,1,2,4,3]', expected: 2 },
      { args: [4, [1, 4, 4]], display: 'target = 4, nums = [1,4,4]', expected: 1 },
      { args: [11, [1, 1, 1, 1, 1, 1]], display: 'target = 11, nums = [1,1,1,1,1,1]', expected: 0 },
      { args: [15, [1, 2, 3, 4, 5]], display: 'target = 15, nums = [1,2,3,4,5]', expected: 5 },
      { args: [6, [10, 2, 3]], display: 'target = 6, nums = [10,2,3]', expected: 1, hidden: true },
      { args: [100, [50, 50]], display: 'target = 100, nums = [50,50]', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'max-consecutive-ones-iii',
    title: 'Max Consecutive Ones III',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 64,
    tags: ['sliding-window', 'binary-array'],
    description: 'Given a binary array nums and integer k, return the maximum number of consecutive 1s if you can flip at most k 0s.',
    whyPattern: 'Finding the longest subarray with at most k zeroes is a classic variable-width sliding window.',
    examples: ['Input: nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2 Output: 6', 'Input: nums = [0,0,1,1,0,0,1,1,1,0,1,1,0,0,0,1,1,1,1], k = 3 Output: 10'],
    hints: ['Hint 1: Count zeroes inside [left..right].', 'Hint 2: Shrink left whenever zeroes > k.'],
    pseudocode: `zeroes = 0, left = 0, best = 0
for right in 0..n-1:
  if nums[right] == 0: zeroes++
  while zeroes > k: if nums[left++] == 0: zeroes--
  best = max(best, right - left + 1)`,
    fnName: 'longestOnes',
    starterCode: `function longestOnes(nums, k) {
  // TODO: track at most k zeroes inside window
  return 0;
}`,
    solutionCode: `function longestOnes(nums, k) {
  let zeroes = 0, left = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeroes++;
    while (zeroes > k) {
      if (nums[left++] === 0) zeroes--;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    cases: [
      { args: [[1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2], display: 'nums = 11 items, k = 2', expected: 6 },
      { args: [[0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3], display: 'nums = 19 items, k = 3', expected: 10 },
      { args: [[0, 0, 0], 0], display: 'nums = [0,0,0], k = 0', expected: 0 },
      { args: [[1, 1, 1], 0], display: 'nums = [1,1,1], k = 0', expected: 3 },
      { args: [[0, 1, 0], 1], display: 'nums = [0,1,0], k = 1', expected: 2, hidden: true },
      { args: [[0, 0, 0], 3], display: 'nums = [0,0,0], k = 3', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'find-all-anagrams-in-a-string',
    title: 'Find All Anagrams in a String',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 51,
    tags: ['sliding-window', 'fixed-window'],
    description: 'Given strings s and p, return an array of all start indices of p anagrams in s.',
    whyPattern: 'Fixed-size sliding window of length p.length checks 26-char frequency match at each step in O(n).',
    examples: ['Input: s = "cbaebabacd", p = "abc" Output: [0,6]', 'Input: s = "abab", p = "ab" Output: [0,1,2]'],
    hints: ['Hint 1: Build target frequency array for p.', 'Hint 2: Slide window over s and record left index whenever counts match.'],
    pseudocode: `if p.length > s.length return []
maintain 26-letter counts over window of size p.length`,
    fnName: 'findAnagrams',
    starterCode: `function findAnagrams(s, p) {
  // TODO: collect all start indices where window matches p's char counts
  return [];
}`,
    solutionCode: `function findAnagrams(s, p) {
  if (p.length > s.length) return [];
  const cp = new Array(26).fill(0);
  const cs = new Array(26).fill(0);
  const a = 'a'.charCodeAt(0);
  for (let i = 0; i < p.length; i++) {
    cp[p.charCodeAt(i) - a]++;
    cs[s.charCodeAt(i) - a]++;
  }
  const res = [];
  const eq = () => cp.every((v, i) => v === cs[i]);
  if (eq()) res.push(0);
  for (let i = p.length; i < s.length; i++) {
    cs[s.charCodeAt(i) - a]++;
    cs[s.charCodeAt(i - p.length) - a]--;
    if (eq()) res.push(i - p.length + 1);
  }
  return res;
}`,
    cases: [
      { args: ['cbaebabacd', 'abc'], display: 's = "cbaebabacd", p = "abc"', expected: [0, 6] },
      { args: ['abab', 'ab'], display: 's = "abab", p = "ab"', expected: [0, 1, 2] },
      { args: ['ab', 'abc'], display: 's = "ab", p = "abc"', expected: [] },
      { args: ['aa', 'bb'], display: 's = "aa", p = "bb"', expected: [] },
      { args: ['baa', 'aa'], display: 's = "baa", p = "aa"', expected: [1], hidden: true },
      { args: ['aaaa', 'a'], display: 's = "aaaa", p = "a"', expected: [0, 1, 2, 3], hidden: true },
    ],
  }),
  buildProblem({
    id: 'subarray-product-less-than-k',
    title: 'Subarray Product Less Than K',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 51,
    tags: ['sliding-window', 'counting'],
    description: 'Given positive integers nums and integer k, return the number of contiguous subarrays where the product < k.',
    whyPattern: 'Because all elements are >= 1, shrinking left while prod >= k ensures (right - left + 1) valid subarrays end at right.',
    examples: ['Input: nums = [10,5,2,6], k = 100 Output: 8', 'Input: nums = [1,2,3], k = 0 Output: 0'],
    hints: ['Hint 1: Handle k <= 1 early (return 0).', 'Hint 2: Add (right - left + 1) after shrinking while prod >= k.'],
    pseudocode: `if k <= 1 return 0
prod = 1, left = 0, ans = 0
for right in 0..n-1:
  prod *= nums[right]
  while prod >= k: prod /= nums[left++]
  ans += right - left + 1`,
    fnName: 'numSubarrayProductLessThanK',
    starterCode: `function numSubarrayProductLessThanK(nums, k) {
  // TODO: count subarrays with product strictly less than k
  return 0;
}`,
    solutionCode: `function numSubarrayProductLessThanK(nums, k) {
  if (k <= 1) return 0;
  let prod = 1, left = 0, ans = 0;
  for (let right = 0; right < nums.length; right++) {
    prod *= nums[right];
    while (prod >= k) prod /= nums[left++];
    ans += right - left + 1;
  }
  return ans;
}`,
    cases: [
      { args: [[10, 5, 2, 6], 100], display: 'nums = [10,5,2,6], k = 100', expected: 8 },
      { args: [[1, 2, 3], 0], display: 'nums = [1,2,3], k = 0', expected: 0 },
      { args: [[1, 1, 1], 2], display: 'nums = [1,1,1], k = 2', expected: 6 },
      { args: [[100], 100], display: 'nums = [100], k = 100', expected: 0 },
      { args: [[1, 2, 3], 1], display: 'nums = [1,2,3], k = 1', expected: 0, hidden: true },
      { args: [[2, 5, 6], 20], display: 'nums = [2,5,6], k = 20', expected: 4, hidden: true },
    ],
  }),
  buildProblem({
    id: 'longest-subarray-of-1s-after-deleting-one-element',
    title: "Longest Subarray of 1's After Deleting One Element",
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'M',
    acceptance: 68,
    tags: ['sliding-window', 'binary-array'],
    description: 'Return the size of the longest non-empty subarray containing only 1s after deleting exactly one element.',
    whyPattern: 'Maintain a window containing at most one 0; since one element must be deleted, its length contribution is right - left.',
    examples: ['Input: nums = [1,1,0,1] Output: 3', 'Input: nums = [0,1,1,1,0,1,1,0,1] Output: 5'],
    hints: ['Hint 1: Allow at most 1 zero inside [left..right].', 'Hint 2: Update best = max(best, right - left).'],
    pseudocode: `zeroes = 0, left = 0, best = 0
for right in 0..n-1:
  if nums[right] == 0: zeroes++
  while zeroes > 1: if nums[left++] == 0: zeroes--
  best = max(best, right - left)`,
    fnName: 'longestSubarray',
    starterCode: `function longestSubarray(nums) {
  // TODO: longest window with at most 1 zero, minus 1 element
  return 0;
}`,
    solutionCode: `function longestSubarray(nums) {
  let zeroes = 0, left = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeroes++;
    while (zeroes > 1) {
      if (nums[left++] === 0) zeroes--;
    }
    best = Math.max(best, right - left);
  }
  return best;
}`,
    cases: [
      { args: [[1, 1, 0, 1]], display: 'nums = [1,1,0,1]', expected: 3 },
      { args: [[0, 1, 1, 1, 0, 1, 1, 0, 1]], display: 'nums = [0,1,1,1,0,1,1,0,1]', expected: 5 },
      { args: [[1, 1, 1]], display: 'nums = [1,1,1]', expected: 2 },
      { args: [[0, 0, 0]], display: 'nums = [0,0,0]', expected: 0 },
      { args: [[1]], display: 'nums = [1]', expected: 0, hidden: true },
      { args: [[1, 0, 1, 0, 1]], display: 'nums = [1,0,1,0,1]', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'sliding-window-maximum',
    title: 'Sliding Window Maximum',
    patternId: 'sliding-window',
    patternName: 'Sliding Window',
    difficulty: 'H',
    acceptance: 47,
    tags: ['sliding-window', 'monotonic-deque'],
    description: 'Given nums and window size k, return the max element in each sliding window from left to right.',
    whyPattern: 'A monotonic decreasing deque of indices keeps the current window maximum at the front in O(n) total time.',
    examples: ['Input: nums = [1,3,-1,-3,5,3,6,7], k = 3 Output: [3,3,5,5,6,7]', 'Input: nums = [1], k = 1 Output: [1]'],
    hints: ['Hint 1: Drop indices <= i - k from the front.', 'Hint 2: Pop smaller values from the back before pushing i.'],
    pseudocode: `dq = [], res = []
for i in 0..n-1:
  if dq[0] <= i - k: dq.shift()
  while dq and nums[dq.last] <= nums[i]: dq.pop()
  dq.push(i); if i >= k - 1: res.push(nums[dq[0]])`,
    fnName: 'maxSlidingWindow',
    starterCode: `function maxSlidingWindow(nums, k) {
  // TODO: monotonic decreasing deque of indices
  return [];
}`,
    solutionCode: `function maxSlidingWindow(nums, k) {
  const dq = [];
  const res = [];
  let head = 0;
  for (let i = 0; i < nums.length; i++) {
    if (head < dq.length && dq[head] <= i - k) head++;
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) res.push(nums[dq[head]]);
  }
  return res;
}`,
    cases: [
      { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], display: 'nums = [1,3,-1,-3,5,3,6,7], k = 3', expected: [3, 3, 5, 5, 6, 7] },
      { args: [[1], 1], display: 'nums = [1], k = 1', expected: [1] },
      { args: [[9, 11], 2], display: 'nums = [9,11], k = 2', expected: [11] },
      { args: [[4, -2], 2], display: 'nums = [4,-2], k = 2', expected: [4] },
      { args: [[7, 2, 4], 2], display: 'nums = [7,2,4], k = 2', expected: [7, 4], hidden: true },
      { args: [[1, -1], 1], display: 'nums = [1,-1], k = 1', expected: [1, -1], hidden: true },
    ],
    xpReward: 190,
  }),
];

export const BINARY_SEARCH_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'binary-search-classic',
    title: 'Binary Search',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'E',
    acceptance: 58,
    status: 'solved',
    tags: ['binary-search', 'array'],
    description: 'Given a sorted array of integers nums and an integer target, return its index or -1 in O(log n) time.',
    whyPattern: 'Halving a sorted search interval at each comparison locates target in logarithmic time.',
    examples: ['Input: nums = [-1,0,3,5,9,12], target = 9 Output: 4', 'Input: nums = [-1,0,3,5,9,12], target = 2 Output: -1'],
    hints: ['Hint 1: Maintain inclusive bounds lo and hi.', 'Hint 2: Compare nums[mid] with target and shrink half.'],
    pseudocode: `lo=0, hi=n-1; while lo <= hi: mid=(lo+hi)>>1; compare nums[mid] vs target`,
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
    cases: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], display: 'nums = [-1,0,3,5,9,12], target = 9', expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], display: 'nums = [-1,0,3,5,9,12], target = 2', expected: -1 },
      { args: [[5], 5], display: 'nums = [5], target = 5', expected: 0 },
      { args: [[2, 5], 5], display: 'nums = [2,5], target = 5', expected: 1 },
      { args: [[1, 3, 5, 7], 1], display: 'nums = [1,3,5,7], target = 1', expected: 0, hidden: true },
      { args: [[1, 3, 5, 7], 8], display: 'nums = [1,3,5,7], target = 8', expected: -1, hidden: true },
    ],
    xpReward: 60,
  }),
  buildProblem({
    id: 'find-minimum-in-rotated-sorted-array',
    title: 'Find Minimum in Rotated Sorted Array',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 51,
    status: 'solved',
    tags: ['binary-search', 'array'],
    description: 'Given the rotated sorted array nums of unique elements, return the minimum element in O(log n) time.',
    whyPattern: 'Comparing nums[mid] against nums[hi] identifies which half contains the rotation pivot.',
    examples: ['Input: nums = [3,4,5,1,2] Output: 1', 'Input: nums = [4,5,6,7,0,1,2] Output: 0'],
    hints: ['Hint 1: If nums[mid] > nums[hi], minimum must be to the right.', 'Hint 2: Otherwise minimum is at mid or left (hi = mid).'],
    pseudocode: `lo=0, hi=n-1
while lo < hi:
  mid = (lo+hi)>>1
  if nums[mid] > nums[hi]: lo = mid + 1 else hi = mid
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
    cases: [
      { args: [[3, 4, 5, 1, 2]], display: 'nums = [3,4,5,1,2]', expected: 1 },
      { args: [[4, 5, 6, 7, 0, 1, 2]], display: 'nums = [4,5,6,7,0,1,2]', expected: 0 },
      { args: [[11, 13, 15, 17]], display: 'nums = [11,13,15,17]', expected: 11 },
      { args: [[2, 1]], display: 'nums = [2,1]', expected: 1 },
      { args: [[5, 1, 2, 3, 4]], display: 'nums = [5,1,2,3,4]', expected: 1, hidden: true },
      { args: [[1]], display: 'nums = [1]', expected: 1, hidden: true },
    ],
    xpReward: 110,
  }),
  buildProblem({
    id: 'search-in-rotated-sorted-array',
    title: 'Search in Rotated Sorted Array',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 38,
    tags: ['binary-search', 'array'],
    description: 'Return the index of target in a rotated sorted array nums, or -1 in O(log n) time.',
    whyPattern: 'At least one half around mid is strictly sorted; checking if target lies in that sorted range halves the space.',
    examples: ['Input: nums = [4,5,6,7,0,1,2], target = 0 Output: 4', 'Input: nums = [4,5,6,7,0,1,2], target = 3 Output: -1'],
    hints: ['Hint 1: Check nums[lo] <= nums[mid] to see if left half is sorted.', 'Hint 2: Discard whichever half cannot contain target.'],
    pseudocode: `lo=0, hi=n-1
while lo <= hi:
  if nums[mid] == target return mid
  if left sorted: check if target in [lo..mid)
  else: check if target in (mid..hi]`,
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
    cases: [
      { args: [[4, 5, 6, 7, 0, 1, 2], 0], display: 'nums = [4,5,6,7,0,1,2], target = 0', expected: 4 },
      { args: [[4, 5, 6, 7, 0, 1, 2], 3], display: 'nums = [4,5,6,7,0,1,2], target = 3', expected: -1 },
      { args: [[1], 0], display: 'nums = [1], target = 0', expected: -1 },
      { args: [[5, 1, 3], 5], display: 'nums = [5,1,3], target = 5', expected: 0 },
      { args: [[3, 1], 1], display: 'nums = [3,1], target = 1', expected: 1, hidden: true },
      { args: [[6, 7, 1, 2, 3, 4, 5], 4], display: 'nums = [6,7,1,2,3,4,5], target = 4', expected: 5, hidden: true },
    ],
    xpReward: 130,
  }),
  buildProblem({
    id: 'search-insert-position',
    title: 'Search Insert Position',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'E',
    acceptance: 47,
    tags: ['binary-search', 'lower-bound'],
    description: 'Given a sorted array of distinct integers and a target, return its index or the index where it would be inserted.',
    whyPattern: 'Lower-bound binary search finds the first index >= target in O(log n).',
    examples: ['Input: nums = [1,3,5,6], target = 5 Output: 2', 'Input: nums = [1,3,5,6], target = 2 Output: 1'],
    hints: ['Hint 1: When loop ends without match, lo is the insert index.', 'Hint 2: If nums[mid] < target -> lo = mid + 1 else hi = mid - 1.'],
    pseudocode: `lo=0, hi=n-1
while lo <= hi:
  mid=(lo+hi)>>1
  if nums[mid] == target: return mid
  if nums[mid] < target: lo = mid + 1 else hi = mid - 1
return lo`,
    fnName: 'searchInsert',
    starterCode: `function searchInsert(nums, target) {
  // TODO: lower-bound binary search
  return 0;
}`,
    solutionCode: `function searchInsert(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return lo;
}`,
    cases: [
      { args: [[1, 3, 5, 6], 5], display: 'nums = [1,3,5,6], target = 5', expected: 2 },
      { args: [[1, 3, 5, 6], 2], display: 'nums = [1,3,5,6], target = 2', expected: 1 },
      { args: [[1, 3, 5, 6], 7], display: 'nums = [1,3,5,6], target = 7', expected: 4 },
      { args: [[1, 3, 5, 6], 0], display: 'nums = [1,3,5,6], target = 0', expected: 0 },
      { args: [[1], 0], display: 'nums = [1], target = 0', expected: 0, hidden: true },
      { args: [[1], 2], display: 'nums = [1], target = 2', expected: 1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'find-first-and-last-position',
    title: 'Find First and Last Position of Element in Sorted Array',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 45,
    tags: ['binary-search', 'bounds'],
    description: 'Given a sorted array nums, find the starting and ending position of target, or [-1, -1].',
    whyPattern: 'Running two biased binary searches (leftmost and rightmost) finds the exact span in O(log n).',
    examples: ['Input: nums = [5,7,7,8,8,10], target = 8 Output: [3,4]', 'Input: nums = [5,7,7,8,8,10], target = 6 Output: [-1,-1]'],
    hints: ['Hint 1: On match, save ans = mid and keep searching left (or right).', 'Hint 2: Call helper findBound(true) and findBound(false).'],
    pseudocode: `findBound(isFirst): on match record ans=mid, move hi=mid-1 (if first) else lo=mid+1`,
    fnName: 'searchRange',
    starterCode: `function searchRange(nums, target) {
  // TODO: two biased binary searches for [first, last]
  return [-1, -1];
}`,
    solutionCode: `function searchRange(nums, target) {
  const findBound = (isFirst) => {
    let lo = 0, hi = nums.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = lo + ((hi - lo) >> 1);
      if (nums[mid] === target) {
        ans = mid;
        if (isFirst) hi = mid - 1;
        else lo = mid + 1;
      } else if (nums[mid] < target) lo = mid + 1;
      else hi = mid - 1;
    }
    return ans;
  };
  return [findBound(true), findBound(false)];
}`,
    cases: [
      { args: [[5, 7, 7, 8, 8, 10], 8], display: 'nums = [5,7,7,8,8,10], target = 8', expected: [3, 4] },
      { args: [[5, 7, 7, 8, 8, 10], 6], display: 'nums = [5,7,7,8,8,10], target = 6', expected: [-1, -1] },
      { args: [[], 0], display: 'nums = [], target = 0', expected: [-1, -1] },
      { args: [[1], 1], display: 'nums = [1], target = 1', expected: [0, 0] },
      { args: [[2, 2, 2, 2], 2], display: 'nums = [2,2,2,2], target = 2', expected: [0, 3], hidden: true },
      { args: [[1, 2, 3], 2], display: 'nums = [1,2,3], target = 2', expected: [1, 1], hidden: true },
    ],
  }),
  buildProblem({
    id: 'find-peak-element',
    title: 'Find Peak Element',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 46,
    tags: ['binary-search', 'slope'],
    description: 'Return the index of any peak element (strictly greater than its neighbors) in O(log n) time.',
    whyPattern: 'Comparing nums[mid] < nums[mid + 1] identifies an uphill slope that guarantees a peak on that side.',
    examples: ['Input: nums = [1,2,3,1] Output: 2', 'Input: nums = [1,2,1,3,5,6,4] Output: 5'],
    hints: ['Hint 1: Loop while lo < hi.', 'Hint 2: If nums[mid] < nums[mid + 1], move lo = mid + 1; else hi = mid.'],
    pseudocode: `lo=0, hi=n-1; while lo < hi:
  if nums[mid] < nums[mid+1]: lo = mid + 1 else hi = mid
return lo`,
    fnName: 'findPeakElement',
    starterCode: `function findPeakElement(nums) {
  // TODO: binary search along ascending slope
  return 0;
}`,
    solutionCode: `function findPeakElement(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
    cases: [
      { args: [[1, 2, 3, 1]], display: 'nums = [1,2,3,1]', expected: 2 },
      { args: [[1, 2, 1, 3, 5, 6, 4]], display: 'nums = [1,2,1,3,5,6,4]', expected: 5 },
      { args: [[1]], display: 'nums = [1]', expected: 0 },
      { args: [[3, 2, 1]], display: 'nums = [3,2,1]', expected: 0 },
      { args: [[1, 2, 3]], display: 'nums = [1,2,3]', expected: 2, hidden: true },
      { args: [[1, 5, 2]], display: 'nums = [1,5,2]', expected: 1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'koko-eating-bananas',
    title: 'Koko Eating Bananas',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 49,
    tags: ['binary-search', 'binary-search-on-answer'],
    description: 'Return the minimum integer eating speed k such that Koko can eat all piles within h hours.',
    whyPattern: 'Feasibility is monotonic in speed k: if k works, all speeds > k work, so binary search on [1..max(piles)].',
    examples: ['Input: piles = [3,6,7,11], h = 8 Output: 4', 'Input: piles = [30,11,23,4,20], h = 5 Output: 30'],
    hints: ['Hint 1: Hours at speed k = sum(Math.ceil(p / k)).', 'Hint 2: Binary search smallest k with hours <= h.'],
    pseudocode: `lo=1, hi=max(piles)
while lo < hi:
  if hours(mid) <= h: hi = mid else lo = mid + 1
return lo`,
    fnName: 'minEatingSpeed',
    starterCode: `function minEatingSpeed(piles, h) {
  // TODO: binary search on answer speed k
  return 1;
}`,
    solutionCode: `function minEatingSpeed(piles, h) {
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    let hrs = 0;
    for (const p of piles) hrs += Math.ceil(p / mid);
    if (hrs <= h) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cases: [
      { args: [[3, 6, 7, 11], 8], display: 'piles = [3,6,7,11], h = 8', expected: 4 },
      { args: [[30, 11, 23, 4, 20], 5], display: 'piles = [30,11,23,4,20], h = 5', expected: 30 },
      { args: [[30, 11, 23, 4, 20], 6], display: 'piles = [30,11,23,4,20], h = 6', expected: 23 },
      { args: [[100], 10], display: 'piles = [100], h = 10', expected: 10 },
      { args: [[1, 1, 1, 1], 4], display: 'piles = [1,1,1,1], h = 4', expected: 1, hidden: true },
      { args: [[312884470], 312884469], display: 'piles = [312884470], h = 312884469', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'capacity-to-ship-packages-within-d-days',
    title: 'Capacity To Ship Packages Within D Days',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 70,
    tags: ['binary-search', 'binary-search-on-answer'],
    description: 'Return the least ship weight capacity that allows shipping all packages in order within days days.',
    whyPattern: 'Days required decreases monotonically as capacity grows, letting us binary search between max(weights) and sum(weights).',
    examples: ['Input: weights = [1,2,3,4,5,6,7,8,9,10], days = 5 Output: 15', 'Input: weights = [3,2,2,4,1,4], days = 3 Output: 6'],
    hints: ['Hint 1: Minimum capacity >= max(weights).', 'Hint 2: Greedily pack days in O(n) for each mid capacity.'],
    pseudocode: `lo=max(w), hi=sum(w)
while lo < hi: if daysNeeded(mid) <= days: hi = mid else lo = mid + 1`,
    fnName: 'shipWithinDays',
    starterCode: `function shipWithinDays(weights, days) {
  // TODO: binary search capacity between max(weights) and sum(weights)
  return 0;
}`,
    solutionCode: `function shipWithinDays(weights, days) {
  let lo = Math.max(...weights);
  let hi = weights.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    let d = 1, cur = 0;
    for (const w of weights) {
      if (cur + w > mid) { d++; cur = 0; }
      cur += w;
    }
    if (d <= days) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cases: [
      { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5], display: 'weights = 1..10, days = 5', expected: 15 },
      { args: [[3, 2, 2, 4, 1, 4], 3], display: 'weights = [3,2,2,4,1,4], days = 3', expected: 6 },
      { args: [[1, 2, 3, 1, 1], 4], display: 'weights = [1,2,3,1,1], days = 4', expected: 3 },
      { args: [[10], 1], display: 'weights = [10], days = 1', expected: 10 },
      { args: [[5, 5, 5, 5], 2], display: 'weights = [5,5,5,5], days = 2', expected: 10, hidden: true },
      { args: [[1, 2, 3], 3], display: 'weights = [1,2,3], days = 3', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'sqrtx',
    title: 'Sqrt(x)',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'E',
    acceptance: 39,
    tags: ['binary-search', 'math'],
    description: 'Given a non-negative integer x, return the square root of x rounded down to the nearest integer.',
    whyPattern: 'mid * mid <= x is monotonic on [0..x], finding floor(sqrt(x)) in O(log x).',
    examples: ['Input: x = 4 Output: 2', 'Input: x = 8 Output: 2'],
    hints: ['Hint 1: Check mid * mid <= x.', 'Hint 2: Track ans = mid when mid * mid <= x and search right.'],
    pseudocode: `lo=0, hi=x, ans=0
while lo <= hi: if mid*mid <= x: ans=mid; lo=mid+1 else hi=mid-1`,
    fnName: 'mySqrt',
    starterCode: `function mySqrt(x) {
  // TODO: integer square root via binary search
  return 0;
}`,
    solutionCode: `function mySqrt(x) {
  if (x < 2) return x;
  let lo = 1, hi = Math.floor(x / 2), ans = 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (mid * mid <= x) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}`,
    cases: [
      { args: [4], display: 'x = 4', expected: 2 },
      { args: [8], display: 'x = 8', expected: 2 },
      { args: [0], display: 'x = 0', expected: 0 },
      { args: [1], display: 'x = 1', expected: 1 },
      { args: [2147395599], display: 'x = 2147395599', expected: 46339, hidden: true },
      { args: [16], display: 'x = 16', expected: 4, hidden: true },
    ],
  }),
  buildProblem({
    id: 'search-a-2d-matrix',
    title: 'Search a 2D Matrix',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 51,
    tags: ['binary-search', 'matrix'],
    description: 'Search target in an m x n sorted matrix where each row starts greater than the previous row ends.',
    whyPattern: 'Flattening index idx -> [Math.floor(idx / cols), idx % cols] runs a single O(log(m*n)) binary search.',
    examples: ['Input: matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3 Output: true', 'Input: matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 13 Output: false'],
    hints: ['Hint 1: Treat the m x n grid as sorted array of length m * n.', 'Hint 2: Map mid to row = floor(mid / n), col = mid % n.'],
    pseudocode: `lo=0, hi=m*n-1; val = matrix[floor(mid/n)][mid%n]`,
    fnName: 'searchMatrix',
    starterCode: `function searchMatrix(matrix, target) {
  // TODO: binary search flattened coordinates
  return false;
}`,
    solutionCode: `function searchMatrix(matrix, target) {
  const m = matrix.length, n = matrix[0].length;
  let lo = 0, hi = m * n - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    const val = matrix[Math.floor(mid / n)][mid % n];
    if (val === target) return true;
    if (val < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}`,
    cases: [
      { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], display: 'matrix = 3x4, target = 3', expected: true },
      { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], display: 'matrix = 3x4, target = 13', expected: false },
      { args: [[[1]], 1], display: 'matrix = [[1]], target = 1', expected: true },
      { args: [[[1, 3]], 2], display: 'matrix = [[1,3]], target = 2', expected: false },
      { args: [[[1], [3], [5]], 5], display: 'matrix = 3x1, target = 5', expected: true, hidden: true },
      { args: [[[2, 4], [6, 8]], 1], display: 'matrix = 2x2, target = 1', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'single-element-in-a-sorted-array',
    title: 'Single Element in a Sorted Array',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 59,
    tags: ['binary-search', 'parity'],
    description: 'Every element appears twice except one. Find that single element in a sorted array in O(log n) time.',
    whyPattern: 'Pair parity (even-odd before the singleton vs odd-even after) tells binary search which half holds the single element.',
    examples: ['Input: nums = [1,1,2,3,3,4,4,8,8] Output: 2', 'Input: nums = [3,3,7,7,10,11,11] Output: 10'],
    hints: ['Hint 1: Force mid to be even (if mid % 2 === 1, mid--).', 'Hint 2: If nums[mid] === nums[mid + 1], singleton is on the right (lo = mid + 2).'],
    pseudocode: `lo=0, hi=n-1
while lo < hi:
  mid = (lo+hi)>>1; if mid % 2 == 1: mid--
  if nums[mid] == nums[mid+1]: lo = mid + 2 else hi = mid
return nums[lo]`,
    fnName: 'singleNonDuplicate',
    starterCode: `function singleNonDuplicate(nums) {
  // TODO: binary search using pair index parity
  return 0;
}`,
    solutionCode: `function singleNonDuplicate(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    let mid = lo + ((hi - lo) >> 1);
    if (mid % 2 === 1) mid--;
    if (nums[mid] === nums[mid + 1]) lo = mid + 2;
    else hi = mid;
  }
  return nums[lo];
}`,
    cases: [
      { args: [[1, 1, 2, 3, 3, 4, 4, 8, 8]], display: 'nums = [1,1,2,3,3,4,4,8,8]', expected: 2 },
      { args: [[3, 3, 7, 7, 10, 11, 11]], display: 'nums = [3,3,7,7,10,11,11]', expected: 10 },
      { args: [[1]], display: 'nums = [1]', expected: 1 },
      { args: [[1, 1, 2]], display: 'nums = [1,1,2]', expected: 2 },
      { args: [[0, 1, 1]], display: 'nums = [0,1,1]', expected: 0, hidden: true },
      { args: [[4, 4, 5, 6, 6]], display: 'nums = [4,4,5,6,6]', expected: 5, hidden: true },
    ],
  }),
  buildProblem({
    id: 'find-smallest-letter-greater-than-target',
    title: 'Find Smallest Letter Greater Than Target',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'E',
    acceptance: 53,
    tags: ['binary-search', 'upper-bound'],
    description: 'Given sorted characters letters and target, return the smallest character strictly greater than target (wrapping around).',
    whyPattern: 'Upper-bound binary search finds the first character > target in O(log n), modulo length for wrap-around.',
    examples: ['Input: letters = ["c","f","j"], target = "a" Output: "c"', 'Input: letters = ["c","f","j"], target = "c" Output: "f"'],
    hints: ['Hint 1: Search for first index where letters[mid] > target.', 'Hint 2: Return letters[lo % letters.length].'],
    pseudocode: `lo=0, hi=n
while lo < hi: if letters[mid] > target: hi = mid else lo = mid + 1
return letters[lo % n]`,
    fnName: 'nextGreatestLetter',
    starterCode: `function nextGreatestLetter(letters, target) {
  // TODO: upper-bound binary search with wrap-around
  return letters[0];
}`,
    solutionCode: `function nextGreatestLetter(letters, target) {
  let lo = 0, hi = letters.length;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (letters[mid] > target) hi = mid;
    else lo = mid + 1;
  }
  return letters[lo % letters.length];
}`,
    cases: [
      { args: [['c', 'f', 'j'], 'a'], display: 'letters = ["c","f","j"], target = "a"', expected: 'c' },
      { args: [['c', 'f', 'j'], 'c'], display: 'letters = ["c","f","j"], target = "c"', expected: 'f' },
      { args: [['x', 'x', 'y', 'y'], 'z'], display: 'letters = ["x","x","y","y"], target = "z"', expected: 'x' },
      { args: [['c', 'f', 'j'], 'j'], display: 'letters = ["c","f","j"], target = "j"', expected: 'c' },
      { args: [['a', 'b'], 'z'], display: 'letters = ["a","b"], target = "z"', expected: 'a', hidden: true },
      { args: [['e', 'e', 'g'], 'e'], display: 'letters = ["e","e","g"], target = "e"', expected: 'g', hidden: true },
    ],
  }),
  buildProblem({
    id: 'median-of-two-sorted-arrays',
    title: 'Median of Two Sorted Arrays',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'H',
    acceptance: 41,
    tags: ['binary-search', 'partition'],
    description: 'Given two sorted arrays nums1 and nums2, return the median of the two sorted arrays in O(log(min(m, n))) time.',
    whyPattern: 'Binary searching the partition cut on the smaller array balances left and right halves without merging.',
    examples: ['Input: nums1 = [1,3], nums2 = [2] Output: 2', 'Input: nums1 = [1,2], nums2 = [3,4] Output: 2.5'],
    hints: ['Hint 1: Always binary search on the shorter array A.', 'Hint 2: Ensure A[i-1] <= B[j] and B[j-1] <= A[i].'],
    pseudocode: `if A.length > B.length: swap(A, B)
binary search cut i in [0..A.length], j = half - i`,
    fnName: 'findMedianSortedArrays',
    starterCode: `function findMedianSortedArrays(nums1, nums2) {
  // TODO: binary search partition across both sorted arrays
  return 0;
}`,
    solutionCode: `function findMedianSortedArrays(nums1, nums2) {
  let A = nums1, B = nums2;
  if (A.length > B.length) [A, B] = [B, A];
  const m = A.length, n = B.length;
  const half = Math.floor((m + n + 1) / 2);
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = lo + ((hi - lo) >> 1);
    const j = half - i;
    const aL = i > 0 ? A[i - 1] : -Infinity;
    const aR = i < m ? A[i] : Infinity;
    const bL = j > 0 ? B[j - 1] : -Infinity;
    const bR = j < n ? B[j] : Infinity;
    if (aL <= bR && bL <= aR) {
      if ((m + n) % 2 === 1) return Math.max(aL, bL);
      return (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
    }
    if (aL > bR) hi = i - 1;
    else lo = i + 1;
  }
  return 0;
}`,
    cases: [
      { args: [[1, 3], [2]], display: 'nums1 = [1,3], nums2 = [2]', expected: 2 },
      { args: [[1, 2], [3, 4]], display: 'nums1 = [1,2], nums2 = [3,4]', expected: 2.5 },
      { args: [[], [1]], display: 'nums1 = [], nums2 = [1]', expected: 1 },
      { args: [[2], []], display: 'nums1 = [2], nums2 = []', expected: 2 },
      { args: [[1, 3, 8], [7, 9, 10, 11]], display: 'nums1 = [1,3,8], nums2 = [7,9,10,11]', expected: 8, hidden: true },
      { args: [[0, 0], [0, 0]], display: 'nums1 = [0,0], nums2 = [0,0]', expected: 0, hidden: true },
    ],
    xpReward: 210,
  }),
  buildProblem({
    id: 'split-array-largest-sum',
    title: 'Split Array Largest Sum',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'H',
    acceptance: 56,
    tags: ['binary-search', 'binary-search-on-answer'],
    description: 'Split nums into k non-empty contiguous subarrays so the largest subarray sum is minimized. Return that minimum largest sum.',
    whyPattern: 'Greedy subarray count decreases monotonically with maxSum limit, enabling binary search on [max(nums)..sum(nums)].',
    examples: ['Input: nums = [7,2,5,10,8], k = 2 Output: 18', 'Input: nums = [1,2,3,4,5], k = 2 Output: 9'],
    hints: ['Hint 1: Same structure as Capacity To Ship Packages.', 'Hint 2: Check how many chunks are needed for limit = mid.'],
    pseudocode: `lo=max(nums), hi=sum(nums)
while lo < hi: if chunksNeeded(mid) <= k: hi = mid else lo = mid + 1`,
    fnName: 'splitArray',
    starterCode: `function splitArray(nums, k) {
  // TODO: binary search minimized largest subarray sum
  return 0;
}`,
    solutionCode: `function splitArray(nums, k) {
  let lo = Math.max(...nums);
  let hi = nums.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    let chunks = 1, cur = 0;
    for (const x of nums) {
      if (cur + x > mid) { chunks++; cur = 0; }
      cur += x;
    }
    if (chunks <= k) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cases: [
      { args: [[7, 2, 5, 10, 8], 2], display: 'nums = [7,2,5,10,8], k = 2', expected: 18 },
      { args: [[1, 2, 3, 4, 5], 2], display: 'nums = [1,2,3,4,5], k = 2', expected: 9 },
      { args: [[1, 4, 4], 3], display: 'nums = [1,4,4], k = 3', expected: 4 },
      { args: [[10], 1], display: 'nums = [10], k = 1', expected: 10 },
      { args: [[2, 3, 1, 2, 4, 3], 5], display: 'nums = [2,3,1,2,4,3], k = 5', expected: 4, hidden: true },
      { args: [[5, 5, 5, 5], 2], display: 'nums = [5,5,5,5], k = 2', expected: 10, hidden: true },
    ],
    xpReward: 190,
  }),
  buildProblem({
    id: 'peak-index-in-a-mountain-array',
    title: 'Peak Index in a Mountain Array',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'M',
    acceptance: 69,
    tags: ['binary-search', 'mountain-array'],
    description: 'Given a mountain array arr that strictly increases to a peak and then strictly decreases, return the peak index in O(log n).',
    whyPattern: 'Checking arr[mid] < arr[mid + 1] tells binary search whether mid sits on the ascending or descending slope.',
    examples: ['Input: arr = [0,1,0] Output: 1', 'Input: arr = [0,10,5,2] Output: 1'],
    hints: ['Hint 1: Loop while lo < hi.', 'Hint 2: If arr[mid] < arr[mid + 1], peak is strictly right (lo = mid + 1).'],
    pseudocode: `lo=0, hi=n-1; while lo < hi: if arr[mid] < arr[mid+1]: lo = mid + 1 else hi = mid
return lo`,
    fnName: 'peakIndexInMountainArray',
    starterCode: `function peakIndexInMountainArray(arr) {
  // TODO: binary search mountain peak
  return 0;
}`,
    solutionCode: `function peakIndexInMountainArray(arr) {
  let lo = 0, hi = arr.length - 1;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (arr[mid] < arr[mid + 1]) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
    cases: [
      { args: [[0, 1, 0]], display: 'arr = [0,1,0]', expected: 1 },
      { args: [[0, 2, 1, 0]], display: 'arr = [0,2,1,0]', expected: 1 },
      { args: [[0, 10, 5, 2]], display: 'arr = [0,10,5,2]', expected: 1 },
      { args: [[3, 4, 5, 1]], display: 'arr = [3,4,5,1]', expected: 2 },
      { args: [[1, 3, 5, 7, 6, 4]], display: 'arr = [1,3,5,7,6,4]', expected: 3, hidden: true },
      { args: [[0, 1, 2, 3, 2]], display: 'arr = [0,1,2,3,2]', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'kth-missing-positive-number',
    title: 'Kth Missing Positive Number',
    patternId: 'binary-search',
    patternName: 'Binary Search',
    difficulty: 'E',
    acceptance: 61,
    tags: ['binary-search', 'sorted-array'],
    description: 'Given a strictly increasing array arr of positive integers and integer k, return the kth positive integer missing from arr.',
    whyPattern: 'At index i, exactly (arr[i] - i - 1) positive integers are missing before arr[i], monotonic in i.',
    examples: ['Input: arr = [2,3,4,7,11], k = 5 Output: 9', 'Input: arr = [1,2,3,4], k = 2 Output: 6'],
    hints: ['Hint 1: Missing count before arr[mid] is arr[mid] - mid - 1.', 'Hint 2: Find first index lo where missing >= k; answer is lo + k.'],
    pseudocode: `lo=0, hi=n
while lo < hi:
  if arr[mid] - mid - 1 < k: lo = mid + 1 else hi = mid
return lo + k`,
    fnName: 'findKthPositive',
    starterCode: `function findKthPositive(arr, k) {
  // TODO: binary search on missing positive count
  return k;
}`,
    solutionCode: `function findKthPositive(arr, k) {
  let lo = 0, hi = arr.length;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (arr[mid] - mid - 1 < k) lo = mid + 1;
    else hi = mid;
  }
  return lo + k;
}`,
    cases: [
      { args: [[2, 3, 4, 7, 11], 5], display: 'arr = [2,3,4,7,11], k = 5', expected: 9 },
      { args: [[1, 2, 3, 4], 2], display: 'arr = [1,2,3,4], k = 2', expected: 6 },
      { args: [[5, 6, 7], 3], display: 'arr = [5,6,7], k = 3', expected: 3 },
      { args: [[2], 1], display: 'arr = [2], k = 1', expected: 1 },
      { args: [[1, 3], 1], display: 'arr = [1,3], k = 1', expected: 2, hidden: true },
      { args: [[3, 10], 5], display: 'arr = [3,10], k = 5', expected: 6, hidden: true },
    ],
  }),
];
