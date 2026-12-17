import type { Problem } from '../../types.ts';
import { buildProblem } from './problemBuilder.ts';

export const ARRAYS_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'maximum-subarray',
    title: 'Maximum Subarray',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 51,
    status: 'solved',
    tags: ['arrays', 'kadane'],
    description: 'Given an integer array nums, find the contiguous subarray with the largest sum and return its sum.',
    whyPattern: 'Kadane linear scan drops negative running prefixes in O(1) space instead of checking O(n²) subarrays.',
    examples: [
      'Input: nums = [-2,1,-3,4,-1,2,1,-5,4] Output: 6',
      'Input: nums = [1] Output: 1',
    ],
    hints: [
      'Hint 1: Reset current sum to nums[i] whenever current sum drops below 0.',
      'Hint 2: Track global best across all indices.',
    ],
    pseudocode: `cur = nums[0], best = nums[0]
for i in 1..n-1: cur = max(nums[i], cur + nums[i]); best = max(best, cur)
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
    cases: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], display: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', expected: 6 },
      { args: [[1]], display: 'nums = [1]', expected: 1 },
      { args: [[5, 4, -1, 7, 8]], display: 'nums = [5,4,-1,7,8]', expected: 23 },
      { args: [[-2, -1]], display: 'nums = [-2,-1]', expected: -1 },
      { args: [[-5, -2, -9]], display: 'nums = [-5,-2,-9]', expected: -2, hidden: true },
      { args: [[3, -2, 5, -1]], display: 'nums = [3,-2,5,-1]', expected: 6, hidden: true },
      { args: [[0, 0, 0]], display: 'nums = [0,0,0]', expected: 0, hidden: true },
    ],
    xpReward: 100,
  }),
  buildProblem({
    id: 'product-of-array-except-self',
    title: 'Product of Array Except Self',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 66,
    status: 'solved',
    tags: ['arrays', 'prefix-product'],
    description: 'Return an array answer where answer[i] equals the product of all elements of nums except nums[i], without using division.',
    whyPattern: 'Prefix and suffix accumulation passes compute left and right products in O(n) without division.',
    examples: [
      'Input: nums = [1,2,3,4] Output: [24,12,8,6]',
      'Input: nums = [-1,1,0,-3,3] Output: [0,0,9,0,0]',
    ],
    hints: [
      'Hint 1: First pass stores prefix product strictly to the left of i.',
      'Hint 2: Second pass multiplies by suffix product strictly to the right of i.',
    ],
    pseudocode: `ans = ones(n)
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
    cases: [
      { args: [[1, 2, 3, 4]], display: 'nums = [1,2,3,4]', expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], display: 'nums = [-1,1,0,-3,3]', expected: [0, 0, 9, 0, 0] },
      { args: [[2, 3]], display: 'nums = [2,3]', expected: [3, 2] },
      { args: [[0, 0]], display: 'nums = [0,0]', expected: [0, 0] },
      { args: [[5, 2, 10]], display: 'nums = [5,2,10]', expected: [20, 50, 10], hidden: true },
      { args: [[1, -1, 1, -1]], display: 'nums = [1,-1,1,-1]', expected: [1, -1, 1, -1], hidden: true },
    ],
    xpReward: 110,
  }),
  buildProblem({
    id: 'move-zeroes',
    title: 'Move Zeroes',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'E',
    acceptance: 62,
    status: 'solved',
    tags: ['arrays', 'in-place'],
    description: 'Move all 0s to the end of nums while maintaining the relative order of non-zero elements, and return the array.',
    whyPattern: 'Maintaining a separate write index compacts non-zero elements in a single O(n) in-place pass.',
    examples: [
      'Input: nums = [0,1,0,3,12] Output: [1,3,12,0,0]',
      'Input: nums = [0] Output: [0]',
    ],
    hints: [
      'Hint 1: Keep a write index for the next non-zero slot.',
      'Hint 2: Swap non-zero values forward as you scan.',
    ],
    pseudocode: `write = 0
for read in 0..n-1:
  if nums[read] != 0: swap(nums[write], nums[read]); write++`,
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
    cases: [
      { args: [[0, 1, 0, 3, 12]], display: 'nums = [0,1,0,3,12]', expected: [1, 3, 12, 0, 0] },
      { args: [[0]], display: 'nums = [0]', expected: [0] },
      { args: [[1, 2, 3]], display: 'nums = [1,2,3]', expected: [1, 2, 3] },
      { args: [[0, 0, 1]], display: 'nums = [0,0,1]', expected: [1, 0, 0] },
      { args: [[4, 0, 5, 0, 0, 2]], display: 'nums = [4,0,5,0,0,2]', expected: [4, 5, 2, 0, 0, 0], hidden: true },
      { args: [[0, 0, 0]], display: 'nums = [0,0,0]', expected: [0, 0, 0], hidden: true },
    ],
    xpReward: 60,
  }),
  buildProblem({
    id: 'running-sum-of-1d-array',
    title: 'Running Sum of 1d Array',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'E',
    acceptance: 86,
    tags: ['arrays', 'prefix-sum'],
    description: 'Given an array nums, return the running sum where runningSum[i] = sum(nums[0]...nums[i]).',
    whyPattern: 'Prefix accumulation reuses the previous running total in O(1) per element.',
    examples: ['Input: nums = [1,2,3,4] Output: [1,3,6,10]', 'Input: nums = [1,1,1,1,1] Output: [1,2,3,4,5]'],
    hints: ['Hint 1: Maintain an accumulator total.', 'Hint 2: Push total + nums[i] at each step.'],
    pseudocode: `acc = 0; for x in nums: acc += x; push acc`,
    fnName: 'runningSum',
    starterCode: `function runningSum(nums) {
  // TODO: accumulate prefix sum
  return [];
}`,
    solutionCode: `function runningSum(nums) {
  const res = [];
  let sum = 0;
  for (const x of nums) {
    sum += x;
    res.push(sum);
  }
  return res;
}`,
    cases: [
      { args: [[1, 2, 3, 4]], display: 'nums = [1,2,3,4]', expected: [1, 3, 6, 10] },
      { args: [[1, 1, 1, 1, 1]], display: 'nums = [1,1,1,1,1]', expected: [1, 2, 3, 4, 5] },
      { args: [[3, 1, 2, 10, 1]], display: 'nums = [3,1,2,10,1]', expected: [3, 4, 6, 16, 17] },
      { args: [[-5]], display: 'nums = [-5]', expected: [-5] },
      { args: [[0, -1, 1, 0]], display: 'nums = [0,-1,1,0]', expected: [0, -1, 0, 0], hidden: true },
      { args: [[10, 20, 30]], display: 'nums = [10,20,30]', expected: [10, 30, 60], hidden: true },
    ],
  }),
  buildProblem({
    id: 'find-pivot-index',
    title: 'Find Pivot Index',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'E',
    acceptance: 58,
    tags: ['arrays', 'prefix-sum'],
    description: 'Return the leftmost index where the sum of all numbers strictly to the left equals the sum strictly to the right, or -1.',
    whyPattern: 'Using totalSum - leftSum - nums[i] gives the right sum in O(1) without extra arrays.',
    examples: ['Input: nums = [1,7,3,6,5,6] Output: 3', 'Input: nums = [1,2,3] Output: -1'],
    hints: ['Hint 1: Compute totalSum once first.', 'Hint 2: Check leftSum === totalSum - leftSum - nums[i].'],
    pseudocode: `total = sum(nums); left = 0
for i in 0..n-1:
  if left == total - left - nums[i]: return i
  left += nums[i]`,
    fnName: 'pivotIndex',
    starterCode: `function pivotIndex(nums) {
  // TODO: compare left sum and right sum via total sum
  return -1;
}`,
    solutionCode: `function pivotIndex(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}`,
    cases: [
      { args: [[1, 7, 3, 6, 5, 6]], display: 'nums = [1,7,3,6,5,6]', expected: 3 },
      { args: [[1, 2, 3]], display: 'nums = [1,2,3]', expected: -1 },
      { args: [[2, 1, -1]], display: 'nums = [2,1,-1]', expected: 0 },
      { args: [[-1, -1, 0, 1, 1, 0]], display: 'nums = [-1,-1,0,1,1,0]', expected: 5 },
      { args: [[0]], display: 'nums = [0]', expected: 0, hidden: true },
      { args: [[1, -1, 5]], display: 'nums = [1,-1,5]', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'majority-element',
    title: 'Majority Element',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'E',
    acceptance: 65,
    tags: ['arrays', 'boyer-moore'],
    description: 'Given an array nums of size n, return the element that appears more than floor(n / 2) times.',
    whyPattern: 'Boyer-Moore voting cancels non-majority pairs in a single pass using O(1) space.',
    examples: ['Input: nums = [3,2,3] Output: 3', 'Input: nums = [2,2,1,1,1,2,2] Output: 2'],
    hints: ['Hint 1: Keep a candidate and vote count.', 'Hint 2: Reset candidate whenever count hits 0.'],
    pseudocode: `cand = 0, count = 0
for x in nums:
  if count == 0: cand = x
  count += (x == cand ? 1 : -1)
return cand`,
    fnName: 'majorityElement',
    starterCode: `function majorityElement(nums) {
  // TODO: Boyer-Moore majority vote
  return 0;
}`,
    solutionCode: `function majorityElement(nums) {
  let cand = 0, count = 0;
  for (const x of nums) {
    if (count === 0) cand = x;
    count += x === cand ? 1 : -1;
  }
  return cand;
}`,
    cases: [
      { args: [[3, 2, 3]], display: 'nums = [3,2,3]', expected: 3 },
      { args: [[2, 2, 1, 1, 1, 2, 2]], display: 'nums = [2,2,1,1,1,2,2]', expected: 2 },
      { args: [[1]], display: 'nums = [1]', expected: 1 },
      { args: [[6, 5, 5]], display: 'nums = [6,5,5]', expected: 5 },
      { args: [[9, 9, 8, 9, 7, 9, 2]], display: 'nums = [9,9,8,9,7,9,2]', expected: 9, hidden: true },
      { args: [[-1, -1, 2]], display: 'nums = [-1,-1,2]', expected: -1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'rotate-array',
    title: 'Rotate Array',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 41,
    tags: ['arrays', 'in-place'],
    description: 'Given an integer array nums, rotate the array to the right by k steps and return it.',
    whyPattern: 'Three in-place reversals (whole array, first k, remaining n-k) rotate in O(n) time and O(1) space.',
    examples: ['Input: nums = [1,2,3,4,5,6,7], k = 3 Output: [5,6,7,1,2,3,4]', 'Input: nums = [-1,-100,3,99], k = 2 Output: [3,99,-1,-100]'],
    hints: ['Hint 1: Always normalize k = k % nums.length.', 'Hint 2: Reverse [0..n-1], [0..k-1], and [k..n-1].'],
    pseudocode: `k %= n
reverse(0, n-1); reverse(0, k-1); reverse(k, n-1)`,
    fnName: 'rotateArray',
    starterCode: `function rotateArray(nums, k) {
  // TODO: rotate nums right by k steps
  return nums;
}`,
    solutionCode: `function rotateArray(nums, k) {
  const n = nums.length;
  if (n === 0) return nums;
  k %= n;
  const rev = (l, r) => {
    while (l < r) {
      [nums[l], nums[r]] = [nums[r], nums[l]];
      l++; r--;
    }
  };
  rev(0, n - 1);
  rev(0, k - 1);
  rev(k, n - 1);
  return nums;
}`,
    cases: [
      { args: [[1, 2, 3, 4, 5, 6, 7], 3], display: 'nums = [1,2,3,4,5,6,7], k = 3', expected: [5, 6, 7, 1, 2, 3, 4] },
      { args: [[-1, -100, 3, 99], 2], display: 'nums = [-1,-100,3,99], k = 2', expected: [3, 99, -1, -100] },
      { args: [[1, 2], 5], display: 'nums = [1,2], k = 5', expected: [2, 1] },
      { args: [[1], 0], display: 'nums = [1], k = 0', expected: [1] },
      { args: [[1, 2, 3, 4], 4], display: 'nums = [1,2,3,4], k = 4', expected: [1, 2, 3, 4], hidden: true },
      { args: [[10, 20, 30], 1], display: 'nums = [10,20,30], k = 1', expected: [30, 10, 20], hidden: true },
    ],
  }),
  buildProblem({
    id: 'best-time-to-buy-and-sell-stock-ii',
    title: 'Best Time to Buy and Sell Stock II',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 67,
    tags: ['arrays', 'greedy'],
    description: 'You may buy and sell a stock multiple times (holding at most one share at a time). Return the maximum profit.',
    whyPattern: 'Collecting every positive adjacent gain prices[i] - prices[i-1] equals optimal multi-peak trading.',
    examples: ['Input: prices = [7,1,5,3,6,4] Output: 7', 'Input: prices = [1,2,3,4,5] Output: 4'],
    hints: ['Hint 1: Any upward slope can be summed day-by-day.', 'Hint 2: Add Math.max(0, prices[i] - prices[i-1]).'],
    pseudocode: `profit = 0
for i in 1..n-1: profit += max(0, prices[i] - prices[i-1])
return profit`,
    fnName: 'maxProfitII',
    starterCode: `function maxProfitII(prices) {
  // TODO: accumulate every positive day-over-day delta
  return 0;
}`,
    solutionCode: `function maxProfitII(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
  }
  return profit;
}`,
    cases: [
      { args: [[7, 1, 5, 3, 6, 4]], display: 'prices = [7,1,5,3,6,4]', expected: 7 },
      { args: [[1, 2, 3, 4, 5]], display: 'prices = [1,2,3,4,5]', expected: 4 },
      { args: [[7, 6, 4, 3, 1]], display: 'prices = [7,6,4,3,1]', expected: 0 },
      { args: [[1]], display: 'prices = [1]', expected: 0 },
      { args: [[2, 1, 2, 0, 1]], display: 'prices = [2,1,2,0,1]', expected: 2, hidden: true },
      { args: [[3, 3, 5, 0, 0, 3, 1, 4]], display: 'prices = [3,3,5,0,0,3,1,4]', expected: 8, hidden: true },
    ],
  }),
  buildProblem({
    id: 'missing-number',
    title: 'Missing Number',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'E',
    acceptance: 68,
    tags: ['arrays', 'math', 'xor'],
    description: 'Given an array nums containing n distinct numbers in [0, n], return the only number missing from the array.',
    whyPattern: 'Comparing expected Gauss sum n*(n+1)/2 against actual sum finds the missing element in O(1) space.',
    examples: ['Input: nums = [3,0,1] Output: 2', 'Input: nums = [0,1] Output: 2'],
    hints: ['Hint 1: Expected sum of 0..n is n * (n + 1) / 2.', 'Hint 2: Subtract actual array sum.'],
    pseudocode: `n = nums.length; return n*(n+1)/2 - sum(nums)`,
    fnName: 'missingNumber',
    starterCode: `function missingNumber(nums) {
  // TODO: find missing value in [0..n]
  return 0;
}`,
    solutionCode: `function missingNumber(nums) {
  const n = nums.length;
  const expected = (n * (n + 1)) / 2;
  const actual = nums.reduce((a, b) => a + b, 0);
  return expected - actual;
}`,
    cases: [
      { args: [[3, 0, 1]], display: 'nums = [3,0,1]', expected: 2 },
      { args: [[0, 1]], display: 'nums = [0,1]', expected: 2 },
      { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], display: 'nums = [9,6,4,2,3,5,7,0,1]', expected: 8 },
      { args: [[0]], display: 'nums = [0]', expected: 1 },
      { args: [[1]], display: 'nums = [1]', expected: 0, hidden: true },
      { args: [[1, 2, 3]], display: 'nums = [1,2,3]', expected: 0, hidden: true },
    ],
  }),
  buildProblem({
    id: 'max-consecutive-ones',
    title: 'Max Consecutive Ones',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'E',
    acceptance: 60,
    tags: ['arrays', 'linear-scan'],
    description: 'Given a binary array nums, return the maximum number of consecutive 1s in the array.',
    whyPattern: 'Single-pass streak counting resets on 0 and updates the global maximum on 1.',
    examples: ['Input: nums = [1,1,0,1,1,1] Output: 3', 'Input: nums = [1,0,1,1,0,1] Output: 2'],
    hints: ['Hint 1: Increment cur on 1, reset cur = 0 on 0.', 'Hint 2: Track best = max(best, cur).'],
    pseudocode: `cur = 0, best = 0
for x in nums: cur = x == 1 ? cur + 1 : 0; best = max(best, cur)`,
    fnName: 'findMaxConsecutiveOnes',
    starterCode: `function findMaxConsecutiveOnes(nums) {
  // TODO: count longest streak of 1s
  return 0;
}`,
    solutionCode: `function findMaxConsecutiveOnes(nums) {
  let cur = 0, best = 0;
  for (const x of nums) {
    cur = x === 1 ? cur + 1 : 0;
    if (cur > best) best = cur;
  }
  return best;
}`,
    cases: [
      { args: [[1, 1, 0, 1, 1, 1]], display: 'nums = [1,1,0,1,1,1]', expected: 3 },
      { args: [[1, 0, 1, 1, 0, 1]], display: 'nums = [1,0,1,1,0,1]', expected: 2 },
      { args: [[0, 0]], display: 'nums = [0,0]', expected: 0 },
      { args: [[1]], display: 'nums = [1]', expected: 1 },
      { args: [[1, 1, 1, 1]], display: 'nums = [1,1,1,1]', expected: 4, hidden: true },
      { args: [[0, 1, 1, 0, 1]], display: 'nums = [0,1,1,0,1]', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'merge-intervals',
    title: 'Merge Intervals',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 48,
    tags: ['arrays', 'sorting', 'intervals'],
    description: 'Given an array of intervals [start, end], merge all overlapping intervals and return the non-overlapping list.',
    whyPattern: 'Sorting intervals by start time ensures any overlap must occur against the last merged interval.',
    examples: ['Input: intervals = [[1,3],[2,6],[8,10],[15,18]] Output: [[1,6],[8,10],[15,18]]', 'Input: intervals = [[1,4],[4,5]] Output: [[1,5]]'],
    hints: ['Hint 1: Sort intervals by start ascending.', 'Hint 2: Compare next[0] <= last[1] to merge end times.'],
    pseudocode: `sort intervals by start
res = [intervals[0]]
for [s, e] in intervals[1..]:
  if s <= res.last[1]: res.last[1] = max(res.last[1], e)
  else res.push([s, e])`,
    fnName: 'mergeIntervals',
    starterCode: `function mergeIntervals(intervals) {
  // TODO: sort by start and merge overlapping intervals
  return [];
}`,
    solutionCode: `function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  intervals.sort((a, b) => a[0] - b[0]);
  const res = [[intervals[0][0], intervals[0][1]]];
  for (let i = 1; i < intervals.length; i++) {
    const last = res[res.length - 1];
    if (intervals[i][0] <= last[1]) {
      last[1] = Math.max(last[1], intervals[i][1]);
    } else {
      res.push([intervals[i][0], intervals[i][1]]);
    }
  }
  return res;
}`,
    cases: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], display: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], display: 'intervals = [[1,4],[4,5]]', expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], display: 'intervals = [[1,4],[0,4]]', expected: [[0, 4]] },
      { args: [[[1, 4], [2, 3]]], display: 'intervals = [[1,4],[2,3]]', expected: [[1, 4]] },
      { args: [[[5, 7], [1, 2], [3, 6]]], display: 'intervals = [[5,7],[1,2],[3,6]]', expected: [[1, 2], [3, 7]], hidden: true },
      { args: [[[2, 3]]], display: 'intervals = [[2,3]]', expected: [[2, 3]], hidden: true },
    ],
  }),
  buildProblem({
    id: 'insert-interval',
    title: 'Insert Interval',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 42,
    tags: ['arrays', 'intervals'],
    description: 'Insert newInterval into a sorted non-overlapping list of intervals and merge if necessary.',
    whyPattern: 'Three linear phases (strictly before, overlapping merge, strictly after) avoid re-sorting.',
    examples: ['Input: intervals = [[1,3],[6,9]], newInterval = [2,5] Output: [[1,5],[6,9]]', 'Input: intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8] Output: [[1,2],[3,10],[12,16]]'],
    hints: ['Hint 1: Push all intervals ending before newInterval[0].', 'Hint 2: Expand newInterval while intervals[i][0] <= newInterval[1].'],
    pseudocode: `push while cur[1] < new[0]
merge while cur[0] <= new[1]
push new, then push rest`,
    fnName: 'insertInterval',
    starterCode: `function insertInterval(intervals, newInterval) {
  // TODO: three-phase linear interval insertion
  return [];
}`,
    solutionCode: `function insertInterval(intervals, newInterval) {
  const res = [];
  let i = 0;
  let [ns, ne] = newInterval;
  while (i < intervals.length && intervals[i][1] < ns) {
    res.push(intervals[i++]);
  }
  while (i < intervals.length && intervals[i][0] <= ne) {
    ns = Math.min(ns, intervals[i][0]);
    ne = Math.max(ne, intervals[i][1]);
    i++;
  }
  res.push([ns, ne]);
  while (i < intervals.length) {
    res.push(intervals[i++]);
  }
  return res;
}`,
    cases: [
      { args: [[[1, 3], [6, 9]], [2, 5]], display: 'intervals = [[1,3],[6,9]], new = [2,5]', expected: [[1, 5], [6, 9]] },
      { args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], display: 'intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], new = [4,8]', expected: [[1, 2], [3, 10], [12, 16]] },
      { args: [[], [5, 7]], display: 'intervals = [], new = [5,7]', expected: [[5, 7]] },
      { args: [[[1, 5]], [2, 3]], display: 'intervals = [[1,5]], new = [2,3]', expected: [[1, 5]] },
      { args: [[[3, 5]], [1, 2]], display: 'intervals = [[3,5]], new = [1,2]', expected: [[1, 2], [3, 5]], hidden: true },
      { args: [[[1, 2]], [3, 5]], display: 'intervals = [[1,2]], new = [3,5]', expected: [[1, 2], [3, 5]], hidden: true },
    ],
  }),
  buildProblem({
    id: 'maximum-product-subarray',
    title: 'Maximum Product Subarray',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 35,
    tags: ['arrays', 'kadane'],
    description: 'Given an integer array nums, find a contiguous subarray that has the largest product and return the product.',
    whyPattern: 'Tracking both current max and current min products handles negative sign flips in O(n).',
    examples: ['Input: nums = [2,3,-2,4] Output: 6', 'Input: nums = [-2,0,-1] Output: 0'],
    hints: ['Hint 1: A negative number swaps max and min.', 'Hint 2: Update curMax and curMin simultaneously from x, x*curMax, x*curMin.'],
    pseudocode: `curMax = curMin = best = nums[0]
for x in nums[1..]:
  candidates = [x, x*curMax, x*curMin]
  curMax = max(candidates); curMin = min(candidates)
  best = max(best, curMax)`,
    fnName: 'maxProduct',
    starterCode: `function maxProduct(nums) {
  // TODO: track both running min and max products
  return 0;
}`,
    solutionCode: `function maxProduct(nums) {
  let curMax = nums[0], curMin = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    const a = x * curMax;
    const b = x * curMin;
    curMax = Math.max(x, a, b);
    curMin = Math.min(x, a, b);
    best = Math.max(best, curMax);
  }
  return best;
}`,
    cases: [
      { args: [[2, 3, -2, 4]], display: 'nums = [2,3,-2,4]', expected: 6 },
      { args: [[-2, 0, -1]], display: 'nums = [-2,0,-1]', expected: 0 },
      { args: [[-2, 3, -4]], display: 'nums = [-2,3,-4]', expected: 24 },
      { args: [[-4]], display: 'nums = [-4]', expected: -4 },
      { args: [[0, 2]], display: 'nums = [0,2]', expected: 2, hidden: true },
      { args: [[2, -5, -2, -4, 3]], display: 'nums = [2,-5,-2,-4,3]', expected: 24, hidden: true },
    ],
  }),
  buildProblem({
    id: 'spiral-matrix',
    title: 'Spiral Matrix',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'M',
    acceptance: 51,
    tags: ['arrays', 'matrix'],
    description: 'Given an m x n matrix, return all elements of the matrix in clockwise spiral order.',
    whyPattern: 'Maintaining four shrinking boundary pointers (top, bottom, left, right) traverses every cell once.',
    examples: ['Input: matrix = [[1,2,3],[4,5,6],[7,8,9]] Output: [1,2,3,6,9,8,7,4,5]', 'Input: matrix = [[1,2],[3,4]] Output: [1,2,4,3]'],
    hints: ['Hint 1: Peel top row, right col, bottom row, left col.', 'Hint 2: Guard bottom & left loops with top <= bottom and left <= right.'],
    pseudocode: `top=0, bottom=m-1, left=0, right=n-1
while top <= bottom and left <= right: peel 4 borders`,
    fnName: 'spiralOrder',
    starterCode: `function spiralOrder(matrix) {
  // TODO: traverse matrix boundaries in spiral order
  return [];
}`,
    solutionCode: `function spiralOrder(matrix) {
  if (!matrix.length) return [];
  const res = [];
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) res.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) res.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) res.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) res.push(matrix[r][left]);
      left++;
    }
  }
  return res;
}`,
    cases: [
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], display: 'matrix = 3x3', expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
      { args: [[[1, 2], [3, 4]]], display: 'matrix = 2x2', expected: [1, 2, 4, 3] },
      { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], display: 'matrix = 3x4', expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
      { args: [[[7]]], display: 'matrix = [[7]]', expected: [7] },
      { args: [[[1], [2], [3]]], display: 'matrix = 3x1', expected: [1, 2, 3], hidden: true },
      { args: [[[1, 2, 3]]], display: 'matrix = 1x3', expected: [1, 2, 3], hidden: true },
    ],
  }),
  buildProblem({
    id: 'first-missing-positive',
    title: 'First Missing Positive',
    patternId: 'arrays',
    patternName: 'Arrays',
    difficulty: 'H',
    acceptance: 40,
    tags: ['arrays', 'cyclic-sort'],
    description: 'Given an unsorted integer array nums, return the smallest positive integer that is not present in nums, in O(n) time and O(1) extra space.',
    whyPattern: 'Cyclic placement puts each value x in [1..n] at index x - 1 so the first mismatch reveals the answer.',
    examples: ['Input: nums = [1,2,0] Output: 3', 'Input: nums = [3,4,-1,1] Output: 2'],
    hints: ['Hint 1: Answer must lie in [1..n + 1].', 'Hint 2: Swap nums[i] to index nums[i] - 1 while valid and not already placed.'],
    pseudocode: `for i in 0..n-1:
  while 1 <= nums[i] <= n and nums[nums[i]-1] != nums[i]:
    swap(nums[i], nums[nums[i]-1])
for i in 0..n-1: if nums[i] != i + 1: return i + 1
return n + 1`,
    fnName: 'firstMissingPositive',
    starterCode: `function firstMissingPositive(nums) {
  // TODO: cyclic sort values into indices [0..n-1]
  return 1;
}`,
    solutionCode: `function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const targetIdx = nums[i] - 1;
      [nums[i], nums[targetIdx]] = [nums[targetIdx], nums[i]];
    }
  }
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) return i + 1;
  }
  return n + 1;
}`,
    cases: [
      { args: [[1, 2, 0]], display: 'nums = [1,2,0]', expected: 3 },
      { args: [[3, 4, -1, 1]], display: 'nums = [3,4,-1,1]', expected: 2 },
      { args: [[7, 8, 9, 11, 12]], display: 'nums = [7,8,9,11,12]', expected: 1 },
      { args: [[1]], display: 'nums = [1]', expected: 2 },
      { args: [[2, 1]], display: 'nums = [2,1]', expected: 3, hidden: true },
      { args: [[1, 1]], display: 'nums = [1,1]', expected: 2, hidden: true },
    ],
  }),
];

export const HASHING_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'two-sum',
    title: 'Two Sum',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 52,
    status: 'solved',
    tags: ['hashing', 'array'],
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    whyPattern: 'HashMap complement lookup turns an O(n²) pair search into an O(n) single pass.',
    examples: [
      'Input: nums = [2,7,11,15], target = 9 Output: [0,1]',
      'Input: nums = [3,2,4], target = 6 Output: [1,2]',
    ],
    hints: [
      'Hint 1: Store each visited number and its index in a Map.',
      'Hint 2: Check if (target - nums[i]) already exists before inserting.',
    ],
    pseudocode: `seen = Map
for i in 0..n-1:
  if seen has (target - nums[i]): return [seen[target - nums[i]], i]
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
    cases: [
      { args: [[2, 7, 11, 15], 9], display: 'nums = [2,7,11,15], target = 9', expected: [0, 1] },
      { args: [[3, 2, 4], 6], display: 'nums = [3,2,4], target = 6', expected: [1, 2] },
      { args: [[3, 3], 6], display: 'nums = [3,3], target = 6', expected: [0, 1] },
      { args: [[-1, -2, -3, -4, -5], -8], display: 'nums = [-1,-2,-3,-4,-5], target = -8', expected: [2, 4] },
      { args: [[0, 4, 3, 0], 0], display: 'nums = [0,4,3,0], target = 0', expected: [0, 3], hidden: true },
      { args: [[1, 5, 9], 14], display: 'nums = [1,5,9], target = 14', expected: [1, 2], hidden: true },
    ],
    xpReward: 60,
  }),
  buildProblem({
    id: 'valid-anagram',
    title: 'Valid Anagram',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 65,
    status: 'solved',
    tags: ['hashing', 'frequency', 'string'],
    description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
    whyPattern: 'Frequency hashing verifies exact character multiset equality in O(n) without O(n log n) sorting.',
    examples: ['Input: s = "anagram", t = "nagaram" Output: true', 'Input: s = "rat", t = "car" Output: false'],
    hints: ['Hint 1: If lengths differ, return false.', 'Hint 2: Increment counts for s and decrement for t in a Map.'],
    pseudocode: `if s.length != t.length return false
count chars in s; subtract chars in t; return false if any < 0`,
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
    cases: [
      { args: ['anagram', 'nagaram'], display: 's = "anagram", t = "nagaram"', expected: true },
      { args: ['rat', 'car'], display: 's = "rat", t = "car"', expected: false },
      { args: ['a', 'ab'], display: 's = "a", t = "ab"', expected: false },
      { args: ['listen', 'silent'], display: 's = "listen", t = "silent"', expected: true },
      { args: ['aacc', 'ccac'], display: 's = "aacc", t = "ccac"', expected: false, hidden: true },
      { args: ['', ''], display: 's = "", t = ""', expected: true, hidden: true },
    ],
    xpReward: 60,
  }),
  buildProblem({
    id: 'group-anagrams',
    title: 'Group Anagrams',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'M',
    acceptance: 69,
    status: 'solved',
    tags: ['hashing', 'string', 'grouping'],
    description: 'Given an array of strings strs, group the anagrams together.',
    whyPattern: 'Mapping each word to a canonical sorted key groups equivalent anagrams into HashMap buckets in O(n · k log k).',
    examples: ['Input: strs = ["eat","tea","tan","ate","nat","bat"] Output: [["eat","tea","ate"],["tan","nat"],["bat"]]', 'Input: strs = [""] Output: [[""]]'],
    hints: ['Hint 1: Sorted characters produce identical keys for anagrams.', 'Hint 2: Append words to Map<key, string[]>.'],
    pseudocode: `groups = Map
for w in strs: key = sort(w); groups[key].push(w)
return values(groups)`,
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
    cases: [
      { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], display: 'strs = ["eat","tea","tan","ate","nat","bat"]', expected: [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']] },
      { args: [['']], display: 'strs = [""]', expected: [['']] },
      { args: [['a']], display: 'strs = ["a"]', expected: [['a']] },
      { args: [['ab', 'ba', 'cd']], display: 'strs = ["ab","ba","cd"]', expected: [['ab', 'ba'], ['cd']] },
      { args: [['abc', 'bca', 'cab', 'xyz']], display: 'strs = ["abc","bca","cab","xyz"]', expected: [['abc', 'bca', 'cab'], ['xyz']], hidden: true },
      { args: [['', '']], display: 'strs = ["",""]', expected: [['', '']], hidden: true },
    ],
    xpReward: 110,
    compareMode: 'unordered-groups',
  }),
  buildProblem({
    id: 'contains-duplicate',
    title: 'Contains Duplicate',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 62,
    tags: ['hashing', 'hash-set'],
    description: 'Given an integer array nums, return true if any value appears at least twice in the array.',
    whyPattern: 'A HashSet detects previously seen elements in O(1) average time per lookup.',
    examples: ['Input: nums = [1,2,3,1] Output: true', 'Input: nums = [1,2,3,4] Output: false'],
    hints: ['Hint 1: Insert numbers into a Set as you iterate.', 'Hint 2: Return true immediately if seen.has(x).'],
    pseudocode: `seen = Set; for x in nums: if x in seen return true; seen.add(x); return false`,
    fnName: 'containsDuplicate',
    starterCode: `function containsDuplicate(nums) {
  // TODO: detect duplicates using a Set
  return false;
}`,
    solutionCode: `function containsDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}`,
    cases: [
      { args: [[1, 2, 3, 1]], display: 'nums = [1,2,3,1]', expected: true },
      { args: [[1, 2, 3, 4]], display: 'nums = [1,2,3,4]', expected: false },
      { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], display: 'nums = [1,1,1,3,3,4,3,2,4,2]', expected: true },
      { args: [[5]], display: 'nums = [5]', expected: false },
      { args: [[-1, -1]], display: 'nums = [-1,-1]', expected: true, hidden: true },
      { args: [[10, 20, 30, 40]], display: 'nums = [10,20,30,40]', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'longest-consecutive-sequence',
    title: 'Longest Consecutive Sequence',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'M',
    acceptance: 47,
    tags: ['hashing', 'hash-set'],
    description: 'Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence in O(n) time.',
    whyPattern: 'HashSet membership lets us start counting only at sequence heads (!set.has(x - 1)), keeping total work O(n).',
    examples: ['Input: nums = [100,4,200,1,3,2] Output: 4', 'Input: nums = [0,3,7,2,5,8,4,6,0,1] Output: 9'],
    hints: ['Hint 1: Put all numbers into a Set.', 'Hint 2: Only walk x+1, x+2... when (x - 1) is NOT in the Set.'],
    pseudocode: `set = Set(nums); best = 0
for x in set:
  if !set.has(x - 1):
    len = 1; while set.has(x + len): len++; best = max(best, len)`,
    fnName: 'longestConsecutive',
    starterCode: `function longestConsecutive(nums) {
  // TODO: start chains only at sequence beginnings (!set.has(x - 1))
  return 0;
}`,
    solutionCode: `function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (!set.has(x - 1)) {
      let cur = x;
      while (set.has(cur + 1)) cur++;
      best = Math.max(best, cur - x + 1);
    }
  }
  return best;
}`,
    cases: [
      { args: [[100, 4, 200, 1, 3, 2]], display: 'nums = [100,4,200,1,3,2]', expected: 4 },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], display: 'nums = [0,3,7,2,5,8,4,6,0,1]', expected: 9 },
      { args: [[]], display: 'nums = []', expected: 0 },
      { args: [[1, 2, 0, 1]], display: 'nums = [1,2,0,1]', expected: 3 },
      { args: [[10, 30, 20]], display: 'nums = [10,30,20]', expected: 1, hidden: true },
      { args: [[-3, -2, -1, 0, 5]], display: 'nums = [-3,-2,-1,0,5]', expected: 4, hidden: true },
    ],
  }),
  buildProblem({
    id: 'top-k-frequent-elements',
    title: 'Top K Frequent Elements',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'M',
    acceptance: 63,
    tags: ['hashing', 'bucket-sort'],
    description: 'Given an integer array nums and an integer k, return the k most frequent elements.',
    whyPattern: 'Counting frequencies in a Map then bucketing by frequency finds the top k in O(n).',
    examples: ['Input: nums = [1,1,1,2,2,3], k = 2 Output: [1,2]', 'Input: nums = [1], k = 1 Output: [1]'],
    hints: ['Hint 1: Build a frequency Map.', 'Hint 2: Sort entries by frequency descending or use frequency buckets.'],
    pseudocode: `freq = Map(nums)
sort keys by freq[key] desc; return first k`,
    fnName: 'topKFrequent',
    starterCode: `function topKFrequent(nums, k) {
  // TODO: count frequencies and return top k elements
  return [];
}`,
    solutionCode: `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map((e) => e[0]);
}`,
    cases: [
      { args: [[1, 1, 1, 2, 2, 3], 2], display: 'nums = [1,1,1,2,2,3], k = 2', expected: [1, 2] },
      { args: [[1], 1], display: 'nums = [1], k = 1', expected: [1] },
      { args: [[4, 4, 4, 5, 5, 6], 1], display: 'nums = [4,4,4,5,5,6], k = 1', expected: [4] },
      { args: [[7, 7, 8, 8, 8, 9], 2], display: 'nums = [7,7,8,8,8,9], k = 2', expected: [8, 7] },
      { args: [[-1, -1, -2, -2, -2], 1], display: 'nums = [-1,-1,-2,-2,-2], k = 1', expected: [-2], hidden: true },
      { args: [[3, 0, 1, 0], 1], display: 'nums = [3,0,1,0], k = 1', expected: [0], hidden: true },
    ],
  }),
  buildProblem({
    id: 'subarray-sum-equals-k',
    title: 'Subarray Sum Equals K',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'M',
    acceptance: 44,
    tags: ['hashing', 'prefix-sum'],
    description: 'Given an integer array nums and integer k, return the total number of subarrays whose sum equals k.',
    whyPattern: 'Hashing prefix sum counts lets us look up how many earlier prefixes equal (curSum - k) in O(1).',
    examples: ['Input: nums = [1,1,1], k = 2 Output: 2', 'Input: nums = [1,2,3], k = 3 Output: 2'],
    hints: ['Hint 1: Initialize prefixCounts = Map([[0, 1]]).', 'Hint 2: Add prefixCounts.get(sum - k) || 0 at each index.'],
    pseudocode: `counts = {0: 1}, sum = 0, ans = 0
for x in nums:
  sum += x; ans += counts[sum - k] || 0; counts[sum]++`,
    fnName: 'subarraySum',
    starterCode: `function subarraySum(nums, k) {
  // TODO: prefix sum + frequency Map
  return 0;
}`,
    solutionCode: `function subarraySum(nums, k) {
  const counts = new Map([[0, 1]]);
  let sum = 0, ans = 0;
  for (const x of nums) {
    sum += x;
    ans += counts.get(sum - k) || 0;
    counts.set(sum, (counts.get(sum) || 0) + 1);
  }
  return ans;
}`,
    cases: [
      { args: [[1, 1, 1], 2], display: 'nums = [1,1,1], k = 2', expected: 2 },
      { args: [[1, 2, 3], 3], display: 'nums = [1,2,3], k = 3', expected: 2 },
      { args: [[1, -1, 0], 0], display: 'nums = [1,-1,0], k = 0', expected: 3 },
      { args: [[3, 4, 7, 2, -3, 1, 4, 2], 7], display: 'nums = [3,4,7,2,-3,1,4,2], k = 7', expected: 4 },
      { args: [[-1, -1, 1], 0], display: 'nums = [-1,-1,1], k = 0', expected: 1, hidden: true },
      { args: [[5], 5], display: 'nums = [5], k = 5', expected: 1, hidden: true },
    ],
  }),
  buildProblem({
    id: 'ransom-note',
    title: 'Ransom Note',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 63,
    tags: ['hashing', 'frequency'],
    description: 'Return true if ransomNote can be constructed by using each letter from magazine at most once.',
    whyPattern: 'Frequency counting in a Map validates letter supply vs demand in O(n + m).',
    examples: ['Input: ransomNote = "aa", magazine = "aab" Output: true', 'Input: ransomNote = "aa", magazine = "ab" Output: false'],
    hints: ['Hint 1: Count characters in magazine first.', 'Hint 2: Decrement for each character in ransomNote.'],
    pseudocode: `freq = count(magazine)
for ch in ransomNote: if --freq[ch] < 0 return false
return true`,
    fnName: 'canConstruct',
    starterCode: `function canConstruct(ransomNote, magazine) {
  // TODO: verify magazine has enough of each character
  return false;
}`,
    solutionCode: `function canConstruct(ransomNote, magazine) {
  const freq = new Map();
  for (const ch of magazine) freq.set(ch, (freq.get(ch) || 0) + 1);
  for (const ch of ransomNote) {
    const next = (freq.get(ch) || 0) - 1;
    if (next < 0) return false;
    freq.set(ch, next);
  }
  return true;
}`,
    cases: [
      { args: ['a', 'b'], display: 'ransomNote = "a", magazine = "b"', expected: false },
      { args: ['aa', 'ab'], display: 'ransomNote = "aa", magazine = "ab"', expected: false },
      { args: ['aa', 'aab'], display: 'ransomNote = "aa", magazine = "aab"', expected: true },
      { args: ['abc', 'cba'], display: 'ransomNote = "abc", magazine = "cba"', expected: true },
      { args: ['', 'abc'], display: 'ransomNote = "", magazine = "abc"', expected: true, hidden: true },
      { args: ['zzz', 'zz'], display: 'ransomNote = "zzz", magazine = "zz"', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'isomorphic-strings',
    title: 'Isomorphic Strings',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 46,
    tags: ['hashing', 'bijection'],
    description: 'Two strings s and t are isomorphic if characters in s can be replaced one-to-one to get t.',
    whyPattern: 'Two HashMaps enforce a strict bijection (no two chars map to the same char and vice versa).',
    examples: ['Input: s = "egg", t = "add" Output: true', 'Input: s = "foo", t = "bar" Output: false'],
    hints: ['Hint 1: Check both s -> t and t -> s mappings.', 'Hint 2: Any conflict means not isomorphic.'],
    pseudocode: `mapST = Map, mapTS = Map
for i in 0..n-1: check consistency in both maps`,
    fnName: 'isIsomorphic',
    starterCode: `function isIsomorphic(s, t) {
  // TODO: verify 1-to-1 character bijection
  return false;
}`,
    solutionCode: `function isIsomorphic(s, t) {
  if (s.length !== t.length) return false;
  const st = new Map();
  const ts = new Map();
  for (let i = 0; i < s.length; i++) {
    const a = s[i], b = t[i];
    if ((st.has(a) && st.get(a) !== b) || (ts.has(b) && ts.get(b) !== a)) {
      return false;
    }
    st.set(a, b);
    ts.set(b, a);
  }
  return true;
}`,
    cases: [
      { args: ['egg', 'add'], display: 's = "egg", t = "add"', expected: true },
      { args: ['foo', 'bar'], display: 's = "foo", t = "bar"', expected: false },
      { args: ['paper', 'title'], display: 's = "paper", t = "title"', expected: true },
      { args: ['badc', 'baba'], display: 's = "badc", t = "baba"', expected: false },
      { args: ['ab', 'aa'], display: 's = "ab", t = "aa"', expected: false, hidden: true },
      { args: ['a', 'z'], display: 's = "a", t = "z"', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'word-pattern',
    title: 'Word Pattern',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 43,
    tags: ['hashing', 'bijection'],
    description: 'Given a pattern and a string s of space-separated words, check if s follows the exact same bijection.',
    whyPattern: 'Bidirectional HashMaps link each pattern letter uniquely to a single word.',
    examples: ['Input: pattern = "abba", s = "dog cat cat dog" Output: true', 'Input: pattern = "abba", s = "dog cat cat fish" Output: false'],
    hints: ['Hint 1: Split s by spaces and compare lengths first.', 'Hint 2: Use two Maps for char->word and word->char.'],
    pseudocode: `words = s.split(' ')
if words.length != pattern.length return false
verify bijection`,
    fnName: 'wordPattern',
    starterCode: `function wordPattern(pattern, s) {
  // TODO: verify char <-> word bijection
  return false;
}`,
    solutionCode: `function wordPattern(pattern, s) {
  const words = s.split(' ');
  if (words.length !== pattern.length) return false;
  const cw = new Map();
  const wc = new Map();
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i], w = words[i];
    if ((cw.has(c) && cw.get(c) !== w) || (wc.has(w) && wc.get(w) !== c)) return false;
    cw.set(c, w);
    wc.set(w, c);
  }
  return true;
}`,
    cases: [
      { args: ['abba', 'dog cat cat dog'], display: 'pattern = "abba", s = "dog cat cat dog"', expected: true },
      { args: ['abba', 'dog cat cat fish'], display: 'pattern = "abba", s = "dog cat cat fish"', expected: false },
      { args: ['aaaa', 'dog cat cat dog'], display: 'pattern = "aaaa", s = "dog cat cat dog"', expected: false },
      { args: ['abba', 'dog dog dog dog'], display: 'pattern = "abba", s = "dog dog dog dog"', expected: false },
      { args: ['abc', 'one two three'], display: 'pattern = "abc", s = "one two three"', expected: true, hidden: true },
      { args: ['ab', 'x'], display: 'pattern = "ab", s = "x"', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'first-unique-character-in-a-string',
    title: 'First Unique Character in a String',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 63,
    tags: ['hashing', 'frequency'],
    description: 'Given a string s, find the first non-repeating character in it and return its index, or -1 if none exists.',
    whyPattern: 'Two linear passes with a frequency Map preserve original order while checking uniqueness in O(1).',
    examples: ['Input: s = "leetcode" Output: 0', 'Input: s = "loveleetcode" Output: 2'],
    hints: ['Hint 1: Pass 1 counts occurrences of each char.', 'Hint 2: Pass 2 returns first index with count === 1.'],
    pseudocode: `freq = count(s)
for i in 0..s.length-1: if freq[s[i]] == 1 return i
return -1`,
    fnName: 'firstUniqChar',
    starterCode: `function firstUniqChar(s) {
  // TODO: return index of first character with frequency 1
  return -1;
}`,
    solutionCode: `function firstUniqChar(s) {
  const freq = new Map();
  for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (freq.get(s[i]) === 1) return i;
  }
  return -1;
}`,
    cases: [
      { args: ['leetcode'], display: 's = "leetcode"', expected: 0 },
      { args: ['loveleetcode'], display: 's = "loveleetcode"', expected: 2 },
      { args: ['aabb'], display: 's = "aabb"', expected: -1 },
      { args: ['z'], display: 's = "z"', expected: 0 },
      { args: ['aadadaad'], display: 's = "aadadaad"', expected: -1, hidden: true },
      { args: ['abcab'], display: 's = "abcab"', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'intersection-of-two-arrays',
    title: 'Intersection of Two Arrays',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 75,
    tags: ['hashing', 'hash-set'],
    description: 'Given two integer arrays nums1 and nums2, return an array of their unique intersection elements (sorted ascending).',
    whyPattern: 'Converting nums1 to a Set allows O(1) membership checks and deduplication.',
    examples: ['Input: nums1 = [1,2,2,1], nums2 = [2,2] Output: [2]', 'Input: nums1 = [4,9,5], nums2 = [9,4,9,8,4] Output: [4,9]'],
    hints: ['Hint 1: Build set1 from nums1.', 'Hint 2: Collect matches from nums2 into outSet.'],
    pseudocode: `s1 = Set(nums1); out = Set()
for x in nums2: if s1.has(x): out.add(x)
return sorted(out)`,
    fnName: 'intersection',
    starterCode: `function intersection(nums1, nums2) {
  // TODO: find unique common values sorted ascending
  return [];
}`,
    solutionCode: `function intersection(nums1, nums2) {
  const s1 = new Set(nums1);
  const out = new Set();
  for (const x of nums2) {
    if (s1.has(x)) out.add(x);
  }
  return Array.from(out).sort((a, b) => a - b);
}`,
    cases: [
      { args: [[1, 2, 2, 1], [2, 2]], display: 'nums1 = [1,2,2,1], nums2 = [2,2]', expected: [2] },
      { args: [[4, 9, 5], [9, 4, 9, 8, 4]], display: 'nums1 = [4,9,5], nums2 = [9,4,9,8,4]', expected: [4, 9] },
      { args: [[1, 2], [3, 4]], display: 'nums1 = [1,2], nums2 = [3,4]', expected: [] },
      { args: [[5], [5]], display: 'nums1 = [5], nums2 = [5]', expected: [5] },
      { args: [[], [1, 2]], display: 'nums1 = [], nums2 = [1,2]', expected: [], hidden: true },
      { args: [[3, 1, 2], [2, 3, 1]], display: 'nums1 = [3,1,2], nums2 = [2,3,1]', expected: [1, 2, 3], hidden: true },
    ],
  }),
  buildProblem({
    id: 'happy-number',
    title: 'Happy Number',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'E',
    acceptance: 57,
    tags: ['hashing', 'cycle-detection'],
    description: 'Return true if repeatedly replacing n with the sum of squares of its digits eventually reaches 1.',
    whyPattern: 'Storing visited numbers in a HashSet detects infinite cycles immediately in O(1) per step.',
    examples: ['Input: n = 19 Output: true', 'Input: n = 2 Output: false'],
    hints: ['Hint 1: Track previously seen numbers in a Set.', 'Hint 2: Stop when n === 1 (true) or seen.has(n) (false).'],
    pseudocode: `seen = Set
while n != 1 and !seen.has(n): seen.add(n); n = sumSquares(n)
return n == 1`,
    fnName: 'isHappy',
    starterCode: `function isHappy(n) {
  // TODO: detect cycle via Set while computing digit square sums
  return false;
}`,
    solutionCode: `function isHappy(n) {
  const seen = new Set();
  const nextVal = (x) => {
    let total = 0;
    while (x > 0) {
      const d = x % 10;
      total += d * d;
      x = Math.floor(x / 10);
    }
    return total;
  };
  while (n !== 1 && !seen.has(n)) {
    seen.add(n);
    n = nextVal(n);
  }
  return n === 1;
}`,
    cases: [
      { args: [19], display: 'n = 19', expected: true },
      { args: [2], display: 'n = 2', expected: false },
      { args: [1], display: 'n = 1', expected: true },
      { args: [7], display: 'n = 7', expected: true },
      { args: [4], display: 'n = 4', expected: false, hidden: true },
      { args: [100], display: 'n = 100', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'continuous-subarray-sum',
    title: 'Continuous Subarray Sum',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'M',
    acceptance: 30,
    tags: ['hashing', 'prefix-sum', 'modulo'],
    description: 'Return true if nums has a subarray of size >= 2 whose sum is a multiple of k.',
    whyPattern: 'If two prefix sums have the same remainder mod k at indices >= 2 apart, their difference is divisible by k.',
    examples: ['Input: nums = [23,2,4,6,7], k = 6 Output: true', 'Input: nums = [23,2,6,4,7], k = 13 Output: false'],
    hints: ['Hint 1: Map remainder -> earliest index (seed 0 -> -1).', 'Hint 2: Check i - modMap.get(rem) >= 2.'],
    pseudocode: `modIdx = {0: -1}, sum = 0
for i in 0..n-1:
  sum = (sum + nums[i]) % k
  if modIdx has sum: if i - modIdx[sum] >= 2 return true
  else modIdx[sum] = i`,
    fnName: 'checkSubarraySum',
    starterCode: `function checkSubarraySum(nums, k) {
  // TODO: track earliest index of prefix sum mod k
  return false;
}`,
    solutionCode: `function checkSubarraySum(nums, k) {
  const modIdx = new Map([[0, -1]]);
  let sum = 0;
  for (let i = 0; i < nums.length; i++) {
    sum = (sum + nums[i]) % k;
    if (modIdx.has(sum)) {
      if (i - modIdx.get(sum) >= 2) return true;
    } else {
      modIdx.set(sum, i);
    }
  }
  return false;
}`,
    cases: [
      { args: [[23, 2, 4, 6, 7], 6], display: 'nums = [23,2,4,6,7], k = 6', expected: true },
      { args: [[23, 2, 6, 4, 7], 6], display: 'nums = [23,2,6,4,7], k = 6', expected: true },
      { args: [[23, 2, 6, 4, 7], 13], display: 'nums = [23,2,6,4,7], k = 13', expected: false },
      { args: [[0, 0], 1], display: 'nums = [0,0], k = 1', expected: true },
      { args: [[5, 0, 0, 0], 3], display: 'nums = [5,0,0,0], k = 3', expected: true, hidden: true },
      { args: [[1, 0], 2], display: 'nums = [1,0], k = 2', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'contiguous-array',
    title: 'Contiguous Array',
    patternId: 'hashing',
    patternName: 'Hashing',
    difficulty: 'M',
    acceptance: 49,
    tags: ['hashing', 'prefix-sum'],
    description: 'Given a binary array nums, return the maximum length of a contiguous subarray with an equal number of 0 and 1.',
    whyPattern: 'Treating 0 as -1 turns equal 0s/1s into a zero-sum subarray, solved by storing earliest balance in a Map.',
    examples: ['Input: nums = [0,1] Output: 2', 'Input: nums = [0,1,0] Output: 2'],
    hints: ['Hint 1: Add +1 for 1 and -1 for 0.', 'Hint 2: Store the first index each balance appears (seed 0 -> -1).'],
    pseudocode: `first = {0: -1}, bal = 0, best = 0
for i in 0..n-1:
  bal += nums[i] == 1 ? 1 : -1
  if first has bal: best = max(best, i - first[bal])
  else first[bal] = i`,
    fnName: 'findMaxLength',
    starterCode: `function findMaxLength(nums) {
  // TODO: track earliest index of running +1/-1 balance
  return 0;
}`,
    solutionCode: `function findMaxLength(nums) {
  const first = new Map([[0, -1]]);
  let bal = 0, best = 0;
  for (let i = 0; i < nums.length; i++) {
    bal += nums[i] === 1 ? 1 : -1;
    if (first.has(bal)) {
      best = Math.max(best, i - first.get(bal));
    } else {
      first.set(bal, i);
    }
  }
  return best;
}`,
    cases: [
      { args: [[0, 1]], display: 'nums = [0,1]', expected: 2 },
      { args: [[0, 1, 0]], display: 'nums = [0,1,0]', expected: 2 },
      { args: [[0, 0, 1, 0, 0, 0, 1, 1]], display: 'nums = [0,0,1,0,0,0,1,1]', expected: 6 },
      { args: [[1, 1, 1]], display: 'nums = [1,1,1]', expected: 0 },
      { args: [[0, 1, 1, 0, 1, 1, 1, 0]], display: 'nums = [0,1,1,0,1,1,1,0]', expected: 4, hidden: true },
      { args: [[0]], display: 'nums = [0]', expected: 0, hidden: true },
    ],
  }),
];
