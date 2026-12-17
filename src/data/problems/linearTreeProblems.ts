import type { Problem } from '../../types.ts';
import { buildProblem } from './problemBuilder.ts';

export const LINKED_LIST_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'reverse-linked-list',
    title: 'Reverse Linked List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'E',
    acceptance: 76,
    tags: ['linked-list', 'pointers'],
    description: 'Given a singly linked list represented as an array head, reverse the list and return the reversed values.',
    whyPattern: 'Reversing pointer direction node-by-node (or symmetric swap) flips order in O(n) time.',
    examples: ['Input: head = [1,2,3,4,5] Output: [5,4,3,2,1]', 'Input: head = [1,2] Output: [2,1]'],
    hints: ['Hint 1: Track prev, curr, and next while iterating.', 'Hint 2: Swap or walk from tail to head.'],
    pseudocode: `prev = null, curr = head; while curr: rewire curr.next = prev`,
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
    cases: [
      { args: [[1, 2, 3, 4, 5]], display: 'head = [1,2,3,4,5]', expected: [5, 4, 3, 2, 1] },
      { args: [[1, 2]], display: 'head = [1,2]', expected: [2, 1] },
      { args: [[]], display: 'head = []', expected: [] },
      { args: [[9]], display: 'head = [9]', expected: [9] },
      { args: [[10, 20, 30]], display: 'head = [10,20,30]', expected: [30, 20, 10], hidden: true },
      { args: [[-1, 0, 1]], display: 'head = [-1,0,1]', expected: [1, 0, -1], hidden: true },
    ],
  }),
  buildProblem({
    id: 'merge-two-sorted-lists',
    title: 'Merge Two Sorted Lists',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'E',
    acceptance: 65,
    tags: ['linked-list', 'merge'],
    description: 'Merge two sorted linked lists list1 and list2 into one sorted list and return its values.',
    whyPattern: 'Advancing whichever list head has the smaller value weaves both sorted chains in O(n + m).',
    examples: ['Input: list1 = [1,2,4], list2 = [1,3,4] Output: [1,1,2,3,4,4]', 'Input: list1 = [], list2 = [0] Output: [0]'],
    hints: ['Hint 1: Maintain pointers i and j for list1 and list2.', 'Hint 2: Append remaining tail once either finishes.'],
    pseudocode: `while i < n and j < m: pick smaller of list1[i], list2[j]`,
    fnName: 'mergeTwoLists',
    starterCode: `function mergeTwoLists(list1, list2) {
  // TODO: merge two sorted lists
  return [];
}`,
    solutionCode: `function mergeTwoLists(list1, list2) {
  const res = [];
  let i = 0, j = 0;
  while (i < list1.length && j < list2.length) {
    if (list1[i] <= list2[j]) res.push(list1[i++]);
    else res.push(list2[j++]);
  }
  while (i < list1.length) res.push(list1[i++]);
  while (j < list2.length) res.push(list2[j++]);
  return res;
}`,
    cases: [
      { args: [[1, 2, 4], [1, 3, 4]], display: 'list1 = [1,2,4], list2 = [1,3,4]', expected: [1, 1, 2, 3, 4, 4] },
      { args: [[], []], display: 'list1 = [], list2 = []', expected: [] },
      { args: [[], [0]], display: 'list1 = [], list2 = [0]', expected: [0] },
      { args: [[2, 5], [1, 3, 6]], display: 'list1 = [2,5], list2 = [1,3,6]', expected: [1, 2, 3, 5, 6] },
      { args: [[-3, 0], [-2, 4]], display: 'list1 = [-3,0], list2 = [-2,4]', expected: [-3, -2, 0, 4], hidden: true },
      { args: [[1], []], display: 'list1 = [1], list2 = []', expected: [1], hidden: true },
    ],
  }),
  buildProblem({
    id: 'middle-of-the-linked-list',
    title: 'Middle of the Linked List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'E',
    acceptance: 79,
    tags: ['linked-list', 'fast-slow'],
    description: 'Given head, return the sublist starting from the middle node (second middle if even length).',
    whyPattern: 'Moving fast 2x and slow 1x lands slow at the exact middle when fast reaches the end.',
    examples: ['Input: head = [1,2,3,4,5] Output: [3,4,5]', 'Input: head = [1,2,3,4,5,6] Output: [4,5,6]'],
    hints: ['Hint 1: Advance slow by 1 and fast by 2.', 'Hint 2: Return head.slice(slow).'],
    pseudocode: `slow = 0, fast = 0; while fast < n - 1: slow++; fast += 2`,
    fnName: 'middleNode',
    starterCode: `function middleNode(head) {
  // TODO: fast & slow pointer to middle node
  return head;
}`,
    solutionCode: `function middleNode(head) {
  let slow = 0, fast = 0;
  while (fast < head.length && fast + 1 < head.length) {
    slow += 1;
    fast += 2;
  }
  return head.slice(slow);
}`,
    cases: [
      { args: [[1, 2, 3, 4, 5]], display: 'head = [1,2,3,4,5]', expected: [3, 4, 5] },
      { args: [[1, 2, 3, 4, 5, 6]], display: 'head = [1,2,3,4,5,6]', expected: [4, 5, 6] },
      { args: [[1]], display: 'head = [1]', expected: [1] },
      { args: [[1, 2]], display: 'head = [1,2]', expected: [2] },
      { args: [[7, 8, 9]], display: 'head = [7,8,9]', expected: [8, 9], hidden: true },
      { args: [[4, 5, 6, 7]], display: 'head = [4,5,6,7]', expected: [6, 7], hidden: true },
    ],
  }),
  buildProblem({
    id: 'remove-nth-node-from-end-of-list',
    title: 'Remove Nth Node From End of List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'M',
    acceptance: 47,
    tags: ['linked-list', 'two-pointers'],
    description: 'Remove the nth node from the end of head and return the updated list.',
    whyPattern: 'Offsetting a fast pointer by n steps positions slow right before the target node in one pass.',
    examples: ['Input: head = [1,2,3,4,5], n = 2 Output: [1,2,3,5]', 'Input: head = [1], n = 1 Output: []'],
    hints: ['Hint 1: Target index from start is head.length - n.', 'Hint 2: Handle removing index 0 cleanly.'],
    pseudocode: `target = head.length - n; return head without element at target`,
    fnName: 'removeNthFromEnd',
    starterCode: `function removeNthFromEnd(head, n) {
  // TODO: remove nth node from the end
  return head;
}`,
    solutionCode: `function removeNthFromEnd(head, n) {
  const target = head.length - n;
  return head.filter((_, idx) => idx !== target);
}`,
    cases: [
      { args: [[1, 2, 3, 4, 5], 2], display: 'head = [1,2,3,4,5], n = 2', expected: [1, 2, 3, 5] },
      { args: [[1], 1], display: 'head = [1], n = 1', expected: [] },
      { args: [[1, 2], 1], display: 'head = [1,2], n = 1', expected: [1] },
      { args: [[1, 2], 2], display: 'head = [1,2], n = 2', expected: [2] },
      { args: [[10, 20, 30], 3], display: 'head = [10,20,30], n = 3', expected: [20, 30], hidden: true },
      { args: [[4, 5, 6, 7], 1], display: 'head = [4,5,6,7], n = 1', expected: [4, 5, 6], hidden: true },
    ],
  }),
  buildProblem({
    id: 'remove-duplicates-from-sorted-list',
    title: 'Remove Duplicates from Sorted List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'E',
    acceptance: 54,
    tags: ['linked-list', 'deduplication'],
    description: 'Given a sorted linked list head, delete all duplicates so each element appears only once.',
    whyPattern: 'Comparing curr with curr.next skips duplicate nodes in a single pass.',
    examples: ['Input: head = [1,1,2] Output: [1,2]', 'Input: head = [1,1,2,3,3] Output: [1,2,3]'],
    hints: ['Hint 1: Only push element if different from last pushed.', 'Hint 2: Handle empty list cleanly.'],
    pseudocode: `for x in head: if res empty or res.last != x: res.push(x)`,
    fnName: 'deleteDuplicates',
    starterCode: `function deleteDuplicates(head) {
  // TODO: keep one copy of each consecutive value
  return [];
}`,
    solutionCode: `function deleteDuplicates(head) {
  const res = [];
  for (const x of head) {
    if (res.length === 0 || res[res.length - 1] !== x) res.push(x);
  }
  return res;
}`,
    cases: [
      { args: [[1, 1, 2]], display: 'head = [1,1,2]', expected: [1, 2] },
      { args: [[1, 1, 2, 3, 3]], display: 'head = [1,1,2,3,3]', expected: [1, 2, 3] },
      { args: [[]], display: 'head = []', expected: [] },
      { args: [[5, 5, 5]], display: 'head = [5,5,5]', expected: [5] },
      { args: [[-1, -1, 0, 2, 2]], display: 'head = [-1,-1,0,2,2]', expected: [-1, 0, 2], hidden: true },
      { args: [[1, 2, 3]], display: 'head = [1,2,3]', expected: [1, 2, 3], hidden: true },
    ],
  }),
  buildProblem({
    id: 'palindrome-linked-list',
    title: 'Palindrome Linked List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'E',
    acceptance: 54,
    tags: ['linked-list', 'fast-slow'],
    description: 'Given the head of a singly linked list, return true if it is a palindrome.',
    whyPattern: 'Finding the middle with fast/slow pointers and reversing the second half checks symmetry in O(n).',
    examples: ['Input: head = [1,2,2,1] Output: true', 'Input: head = [1,2] Output: false'],
    hints: ['Hint 1: Compare from outer ends inward.', 'Hint 2: Any mismatch returns false.'],
    pseudocode: `l=0, r=n-1; while l < r: if head[l++] != head[r--] return false; return true`,
    fnName: 'isPalindromeList',
    starterCode: `function isPalindromeList(head) {
  // TODO: verify list is symmetric
  return false;
}`,
    solutionCode: `function isPalindromeList(head) {
  let l = 0, r = head.length - 1;
  while (l < r) {
    if (head[l++] !== head[r--]) return false;
  }
  return true;
}`,
    cases: [
      { args: [[1, 2, 2, 1]], display: 'head = [1,2,2,1]', expected: true },
      { args: [[1, 2]], display: 'head = [1,2]', expected: false },
      { args: [[1]], display: 'head = [1]', expected: true },
      { args: [[1, 2, 3, 2, 1]], display: 'head = [1,2,3,2,1]', expected: true },
      { args: [[]], display: 'head = []', expected: true, hidden: true },
      { args: [[1, 0, 1, 1]], display: 'head = [1,0,1,1]', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'odd-even-linked-list',
    title: 'Odd Even Linked List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'M',
    acceptance: 62,
    tags: ['linked-list', 'reordering'],
    description: 'Group all nodes at odd 1-based positions followed by nodes at even 1-based positions, preserving relative order.',
    whyPattern: 'Maintaining separate odd and even chains and linking odd.tail -> even.head reorders in O(n).',
    examples: ['Input: head = [1,2,3,4,5] Output: [1,3,5,2,4]', 'Input: head = [2,1,3,5,6,4,7] Output: [2,3,6,7,1,5,4]'],
    hints: ['Hint 1: Collect even indices (0, 2, 4...) first, then odd indices (1, 3, 5...).', 'Hint 2: Concatenate odd-positioned and even-positioned chains.'],
    pseudocode: `odds = head at 0,2,4..; evens = head at 1,3,5..; return odds + evens`,
    fnName: 'oddEvenList',
    starterCode: `function oddEvenList(head) {
  // TODO: group 1-based odd positions then even positions
  return [];
}`,
    solutionCode: `function oddEvenList(head) {
  const odds = [], evens = [];
  for (let i = 0; i < head.length; i++) {
    if (i % 2 === 0) odds.push(head[i]);
    else evens.push(head[i]);
  }
  return odds.concat(evens);
}`,
    cases: [
      { args: [[1, 2, 3, 4, 5]], display: 'head = [1,2,3,4,5]', expected: [1, 3, 5, 2, 4] },
      { args: [[2, 1, 3, 5, 6, 4, 7]], display: 'head = [2,1,3,5,6,4,7]', expected: [2, 3, 6, 7, 1, 5, 4] },
      { args: [[]], display: 'head = []', expected: [] },
      { args: [[1]], display: 'head = [1]', expected: [1] },
      { args: [[1, 2]], display: 'head = [1,2]', expected: [1, 2], hidden: true },
      { args: [[10, 20, 30, 40]], display: 'head = [10,20,30,40]', expected: [10, 30, 20, 40], hidden: true },
    ],
  }),
  buildProblem({
    id: 'reorder-list',
    title: 'Reorder List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'M',
    acceptance: 60,
    tags: ['linked-list', 'pointers'],
    description: 'Reorder list L0 -> L1 -> ... -> Ln into L0 -> Ln -> L1 -> Ln-1 -> ...',
    whyPattern: 'Interleaving from front and reversed back half merges outer ends inward in O(n).',
    examples: ['Input: head = [1,2,3,4] Output: [1,4,2,3]', 'Input: head = [1,2,3,4,5] Output: [1,5,2,4,3]'],
    hints: ['Hint 1: Alternate picking from left and right ends.', 'Hint 2: Stop when l > r.'],
    pseudocode: `l=0, r=n-1; while l <= r: push head[l++]; if l <= r push head[r--]`,
    fnName: 'reorderList',
    starterCode: `function reorderList(head) {
  // TODO: interleave first and reversed second halves
  return [];
}`,
    solutionCode: `function reorderList(head) {
  const res = [];
  let l = 0, r = head.length - 1;
  while (l <= r) {
    res.push(head[l++]);
    if (l <= r) res.push(head[r--]);
  }
  return res;
}`,
    cases: [
      { args: [[1, 2, 3, 4]], display: 'head = [1,2,3,4]', expected: [1, 4, 2, 3] },
      { args: [[1, 2, 3, 4, 5]], display: 'head = [1,2,3,4,5]', expected: [1, 5, 2, 4, 3] },
      { args: [[1]], display: 'head = [1]', expected: [1] },
      { args: [[1, 2]], display: 'head = [1,2]', expected: [1, 2] },
      { args: [[]], display: 'head = []', expected: [], hidden: true },
      { args: [[1, 2, 3]], display: 'head = [1,2,3]', expected: [1, 3, 2], hidden: true },
    ],
  }),
  buildProblem({
    id: 'rotate-list',
    title: 'Rotate List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'M',
    acceptance: 39,
    tags: ['linked-list', 'pointers'],
    description: 'Given the head of a linked list, rotate the list to the right by k places.',
    whyPattern: 'Connecting tail to head forms a cycle and cutting at (n - k % n) completes rotation in one pass.',
    examples: ['Input: head = [1,2,3,4,5], k = 2 Output: [4,5,1,2,3]', 'Input: head = [0,1,2], k = 4 Output: [2,0,1]'],
    hints: ['Hint 1: Normalize k = k % head.length.', 'Hint 2: Split at n - k and move tail slice to front.'],
    pseudocode: `if !n return []; k %= n; return head.slice(n-k).concat(head.slice(0, n-k))`,
    fnName: 'rotateRight',
    starterCode: `function rotateRight(head, k) {
  // TODO: rotate linked list right by k places
  return [];
}`,
    solutionCode: `function rotateRight(head, k) {
  const n = head.length;
  if (n === 0) return [];
  const shift = k % n;
  if (shift === 0) return [...head];
  return head.slice(n - shift).concat(head.slice(0, n - shift));
}`,
    cases: [
      { args: [[1, 2, 3, 4, 5], 2], display: 'head = [1,2,3,4,5], k = 2', expected: [4, 5, 1, 2, 3] },
      { args: [[0, 1, 2], 4], display: 'head = [0,1,2], k = 4', expected: [2, 0, 1] },
      { args: [[], 3], display: 'head = [], k = 3', expected: [] },
      { args: [[1], 99], display: 'head = [1], k = 99', expected: [1] },
      { args: [[1, 2], 2], display: 'head = [1,2], k = 2', expected: [1, 2], hidden: true },
      { args: [[5, 6, 7], 1], display: 'head = [5,6,7], k = 1', expected: [7, 5, 6], hidden: true },
    ],
  }),
  buildProblem({
    id: 'swap-nodes-in-pairs',
    title: 'Swap Nodes in Pairs',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'M',
    acceptance: 66,
    tags: ['linked-list', 'swapping'],
    description: 'Given a linked list head, swap every two adjacent nodes and return the list.',
    whyPattern: 'Stepping by 2 and rewiring adjacent pairs swaps locally without altering extra nodes.',
    examples: ['Input: head = [1,2,3,4] Output: [2,1,4,3]', 'Input: head = [1] Output: [1]'],
    hints: ['Hint 1: Loop i += 2 while i + 1 < head.length.', 'Hint 2: Swap elements at i and i + 1.'],
    pseudocode: `for i = 0; i + 1 < n; i += 2: swap(res[i], res[i+1])`,
    fnName: 'swapPairs',
    starterCode: `function swapPairs(head) {
  // TODO: swap every two adjacent elements
  return [];
}`,
    solutionCode: `function swapPairs(head) {
  const res = [...head];
  for (let i = 0; i + 1 < res.length; i += 2) {
    [res[i], res[i + 1]] = [res[i + 1], res[i]];
  }
  return res;
}`,
    cases: [
      { args: [[1, 2, 3, 4]], display: 'head = [1,2,3,4]', expected: [2, 1, 4, 3] },
      { args: [[]], display: 'head = []', expected: [] },
      { args: [[1]], display: 'head = [1]', expected: [1] },
      { args: [[1, 2, 3]], display: 'head = [1,2,3]', expected: [2, 1, 3] },
      { args: [[5, 6]], display: 'head = [5,6]', expected: [6, 5], hidden: true },
      { args: [[1, 2, 3, 4, 5, 6]], display: 'head = [1,2,3,4,5,6]', expected: [2, 1, 4, 3, 6, 5], hidden: true },
    ],
  }),
  buildProblem({
    id: 'remove-linked-list-elements',
    title: 'Remove Linked List Elements',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'E',
    acceptance: 50,
    tags: ['linked-list', 'dummy-head'],
    description: 'Remove all nodes of head that have value equal to val, and return the remaining list.',
    whyPattern: 'A dummy head node eliminates special cases when the first node(s) match val.',
    examples: ['Input: head = [1,2,6,3,4,5,6], val = 6 Output: [1,2,3,4,5]', 'Input: head = [7,7,7,7], val = 7 Output: []'],
    hints: ['Hint 1: Filter or skip any node whose value === val.', 'Hint 2: Preserve relative order of surviving nodes.'],
    pseudocode: `return [x for x in head if x != val]`,
    fnName: 'removeElements',
    starterCode: `function removeElements(head, val) {
  // TODO: skip all nodes matching val
  return [];
}`,
    solutionCode: `function removeElements(head, val) {
  return head.filter((x) => x !== val);
}`,
    cases: [
      { args: [[1, 2, 6, 3, 4, 5, 6], 6], display: 'head = [1,2,6,3,4,5,6], val = 6', expected: [1, 2, 3, 4, 5] },
      { args: [[], 1], display: 'head = [], val = 1', expected: [] },
      { args: [[7, 7, 7, 7], 7], display: 'head = [7,7,7,7], val = 7', expected: [] },
      { args: [[1, 2, 2, 1], 2], display: 'head = [1,2,2,1], val = 2', expected: [1, 1] },
      { args: [[1, 2, 3], 4], display: 'head = [1,2,3], val = 4', expected: [1, 2, 3], hidden: true },
      { args: [[6, 1, 6], 6], display: 'head = [6,1,6], val = 6', expected: [1], hidden: true },
    ],
  }),
  buildProblem({
    id: 'partition-list',
    title: 'Partition List',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'M',
    acceptance: 57,
    tags: ['linked-list', 'dummy-head'],
    description: 'Partition head so all nodes < x come before nodes >= x, preserving original relative order.',
    whyPattern: 'Maintaining two dummy-headed lists (before and after) separates elements stably in O(n).',
    examples: ['Input: head = [1,4,3,2,5,2], x = 3 Output: [1,2,2,4,3,5]', 'Input: head = [2,1], x = 2 Output: [1,2]'],
    hints: ['Hint 1: Append < x to before list, >= x to after list.', 'Hint 2: Join before + after.'],
    pseudocode: `before = [], after = []
for v in head: if v < x: before.push(v) else after.push(v)
return before + after`,
    fnName: 'partition',
    starterCode: `function partition(head, x) {
  // TODO: stable partition around pivot x
  return [];
}`,
    solutionCode: `function partition(head, x) {
  const before = [], after = [];
  for (const v of head) {
    if (v < x) before.push(v);
    else after.push(v);
  }
  return before.concat(after);
}`,
    cases: [
      { args: [[1, 4, 3, 2, 5, 2], 3], display: 'head = [1,4,3,2,5,2], x = 3', expected: [1, 2, 2, 4, 3, 5] },
      { args: [[2, 1], 2], display: 'head = [2,1], x = 2', expected: [1, 2] },
      { args: [[], 0], display: 'head = [], x = 0', expected: [] },
      { args: [[3, 1, 2], 3], display: 'head = [3,1,2], x = 3', expected: [1, 2, 3] },
      { args: [[1, 1], 5], display: 'head = [1,1], x = 5', expected: [1, 1], hidden: true },
      { args: [[5, 4, 3], 2], display: 'head = [5,4,3], x = 2', expected: [5, 4, 3], hidden: true },
    ],
  }),
  buildProblem({
    id: 'add-two-numbers-reversed',
    title: 'Add Two Numbers',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'M',
    acceptance: 44,
    tags: ['linked-list', 'math'],
    description: 'Two non-negative integers are stored in reverse order in arrays l1 and l2. Add them and return the sum as a reversed digit array.',
    whyPattern: 'Digits start from least-significant head, so single-pass carry propagation computes the sum in O(max(n, m)).',
    examples: ['Input: l1 = [2,4,3], l2 = [5,6,4] Output: [7,0,8]', 'Input: l1 = [9,9], l2 = [1] Output: [0,0,1]'],
    hints: ['Hint 1: Track carry = 0 across indices i = 0..maxLen.', 'Hint 2: Push sum % 10 and update carry = Math.floor(sum / 10).'],
    pseudocode: `i=0, carry=0, res=[]
while i < l1.length or i < l2.length or carry:
  s = carry + (l1[i]||0) + (l2[i]||0); res.push(s % 10); carry = floor(s/10); i++`,
    fnName: 'addTwoNumbers',
    starterCode: `function addTwoNumbers(l1, l2) {
  // TODO: add reverse-digit lists with carry
  return [];
}`,
    solutionCode: `function addTwoNumbers(l1, l2) {
  const res = [];
  let i = 0, carry = 0;
  while (i < l1.length || i < l2.length || carry > 0) {
    const sum = carry + (i < l1.length ? l1[i] : 0) + (i < l2.length ? l2[i] : 0);
    res.push(sum % 10);
    carry = Math.floor(sum / 10);
    i++;
  }
  return res;
}`,
    cases: [
      { args: [[2, 4, 3], [5, 6, 4]], display: 'l1 = [2,4,3], l2 = [5,6,4]', expected: [7, 0, 8] },
      { args: [[0], [0]], display: 'l1 = [0], l2 = [0]', expected: [0] },
      { args: [[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], display: 'l1 = [9..9], l2 = [9,9,9,9]', expected: [8, 9, 9, 9, 0, 0, 0, 1] },
      { args: [[9, 9], [1]], display: 'l1 = [9,9], l2 = [1]', expected: [0, 0, 1] },
      { args: [[1, 8], [0]], display: 'l1 = [1,8], l2 = [0]', expected: [1, 8], hidden: true },
      { args: [[5], [5]], display: 'l1 = [5], l2 = [5]', expected: [0, 1], hidden: true },
    ],
  }),
  buildProblem({
    id: 'remove-duplicates-from-sorted-list-ii',
    title: 'Remove Duplicates from Sorted List II',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'M',
    acceptance: 48,
    tags: ['linked-list', 'pointers'],
    description: 'Given a sorted linked list head, delete all nodes that have duplicate numbers, leaving only distinct numbers.',
    whyPattern: 'Skipping entire runs of repeated values via a prev pointer removes every duplicate group cleanly.',
    examples: ['Input: head = [1,2,3,3,4,4,5] Output: [1,2,5]', 'Input: head = [1,1,1,2,3] Output: [2,3]'],
    hints: ['Hint 1: Check if head[i] === head[i + 1].', 'Hint 2: Advance i past the whole duplicate run.'],
    pseudocode: `i = 0; while i < n:
  if i+1 < n and head[i] == head[i+1]: skip all == head[i]
  else: res.push(head[i++])`,
    fnName: 'deleteDuplicatesII',
    starterCode: `function deleteDuplicatesII(head) {
  // TODO: keep only values that appear exactly once
  return [];
}`,
    solutionCode: `function deleteDuplicatesII(head) {
  const res = [];
  let i = 0;
  while (i < head.length) {
    if (i + 1 < head.length && head[i] === head[i + 1]) {
      const dup = head[i];
      while (i < head.length && head[i] === dup) i++;
    } else {
      res.push(head[i++]);
    }
  }
  return res;
}`,
    cases: [
      { args: [[1, 2, 3, 3, 4, 4, 5]], display: 'head = [1,2,3,3,4,4,5]', expected: [1, 2, 5] },
      { args: [[1, 1, 1, 2, 3]], display: 'head = [1,1,1,2,3]', expected: [2, 3] },
      { args: [[1, 1]], display: 'head = [1,1]', expected: [] },
      { args: [[]], display: 'head = []', expected: [] },
      { args: [[1, 2, 2]], display: 'head = [1,2,2]', expected: [1], hidden: true },
      { args: [[1, 2, 3]], display: 'head = [1,2,3]', expected: [1, 2, 3], hidden: true },
    ],
  }),
  buildProblem({
    id: 'linked-list-cycle-check',
    title: 'Linked List Cycle',
    patternId: 'linked-list',
    patternName: 'Linked List',
    difficulty: 'E',
    acceptance: 51,
    tags: ['linked-list', 'floyd-cycle'],
    description: 'Given head and pos (index where tail connects, or -1 for no cycle), return true if the linked list has a cycle.',
    whyPattern: 'Floyd tortoise-and-hare pointers prove cycle existence in O(1) space when fast catches slow.',
    examples: ['Input: head = [3,2,0,-4], pos = 1 Output: true', 'Input: head = [1], pos = -1 Output: false'],
    hints: ['Hint 1: Build next-index simulation from head & pos.', 'Hint 2: Advance slow by 1 step and fast by 2 steps.'],
    pseudocode: `if pos < 0 or head empty return false
slow = 0, fast = 0; step slow 1x, fast 2x until meet or -1`,
    fnName: 'hasCycle',
    starterCode: `function hasCycle(head, pos) {
  // TODO: detect cycle using Floyd fast/slow pointers
  return false;
}`,
    solutionCode: `function hasCycle(head, pos) {
  const n = head.length;
  if (n === 0 || pos < 0 || pos >= n) return false;
  const nextIdx = (idx) => (idx === n - 1 ? pos : idx + 1);
  let slow = 0, fast = 0;
  for (let steps = 0; steps <= n * 2; steps++) {
    slow = nextIdx(slow);
    fast = nextIdx(nextIdx(fast));
    if (slow === fast) return true;
  }
  return false;
}`,
    cases: [
      { args: [[3, 2, 0, -4], 1], display: 'head = [3,2,0,-4], pos = 1', expected: true },
      { args: [[1, 2], 0], display: 'head = [1,2], pos = 0', expected: true },
      { args: [[1], -1], display: 'head = [1], pos = -1', expected: false },
      { args: [[], -1], display: 'head = [], pos = -1', expected: false },
      { args: [[1], 0], display: 'head = [1], pos = 0', expected: true, hidden: true },
      { args: [[1, 2, 3, 4], -1], display: 'head = [1,2,3,4], pos = -1', expected: false, hidden: true },
    ],
  }),
];

export const STACK_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'E',
    acceptance: 41,
    tags: ['stack', 'string'],
    description: 'Given a string s containing (, ), {, }, [, ], determine if the input brackets are properly matched and nested.',
    whyPattern: 'LIFO stack order ensures every closing bracket matches the most recently opened unmatched bracket.',
    examples: ['Input: s = "()[]{}" Output: true', 'Input: s = "(]" Output: false'],
    hints: ['Hint 1: Push opening brackets onto stack.', 'Hint 2: On closing bracket, check stack.pop() matches.'],
    pseudocode: `stack = []
for ch in s: push open, or pop & compare on close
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
    cases: [
      { args: ['()'], display: 's = "()"', expected: true },
      { args: ['()[]{}'], display: 's = "()[]{}"', expected: true },
      { args: ['(]'], display: 's = "(]"', expected: false },
      { args: ['([{}])'], display: 's = "([{}])"', expected: true },
      { args: ['(('], display: 's = "(("', expected: false, hidden: true },
      { args: [']'], display: 's = "]"', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'daily-temperatures',
    title: 'Daily Temperatures',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 66,
    tags: ['stack', 'monotonic-stack', 'array'],
    description: 'Return answer[i] = number of days you have to wait after day i to get a warmer temperature, or 0.',
    whyPattern: 'A monotonic decreasing stack of indices resolves each day as soon as a warmer day arrives in O(n) total.',
    examples: ['Input: temperatures = [73,74,75,71,69,72,76,73] Output: [1,1,4,2,1,1,0,0]', 'Input: temperatures = [30,40,50,60] Output: [1,1,1,0]'],
    hints: ['Hint 1: Push day indices onto stack.', 'Hint 2: Pop while temps[i] > temps[stack.top] and record i - prev.'],
    pseudocode: `ans = zeros(n), stack = []
for i in 0..n-1:
  while stack and t[i] > t[stack.top]: prev = stack.pop(); ans[prev] = i - prev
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
    cases: [
      { args: [[73, 74, 75, 71, 69, 72, 76, 73]], display: 'temperatures = [73,74,75,71,69,72,76,73]', expected: [1, 1, 4, 2, 1, 1, 0, 0] },
      { args: [[30, 40, 50, 60]], display: 'temperatures = [30,40,50,60]', expected: [1, 1, 1, 0] },
      { args: [[30, 60, 90]], display: 'temperatures = [30,60,90]', expected: [1, 1, 0] },
      { args: [[80, 70, 60]], display: 'temperatures = [80,70,60]', expected: [0, 0, 0] },
      { args: [[50]], display: 'temperatures = [50]', expected: [0], hidden: true },
      { args: [[55, 55, 60]], display: 'temperatures = [55,55,60]', expected: [2, 1, 0], hidden: true },
    ],
    xpReward: 130,
  }),
  buildProblem({
    id: 'evaluate-reverse-polish-notation',
    title: 'Evaluate Reverse Polish Notation',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 52,
    tags: ['stack', 'math'],
    description: 'Evaluate the value of an arithmetic expression in Reverse Polish Notation (division truncates toward zero).',
    whyPattern: 'Operand stack pops the two most recent values whenever an operator token arrives.',
    examples: ['Input: tokens = ["2","1","+","3","*"] Output: 9', 'Input: tokens = ["4","13","5","/","+"] Output: 6'],
    hints: ['Hint 1: Push parsed integers onto stack.', 'Hint 2: For operators pop b then a, compute (a op b) using Math.trunc for /.'],
    pseudocode: `for tok in tokens:
  if op: b=pop(), a=pop(); push(a op b)
  else push(Number(tok))`,
    fnName: 'evalRPN',
    starterCode: `function evalRPN(tokens) {
  // TODO: evaluate postfix tokens with a stack
  return 0;
}`,
    solutionCode: `function evalRPN(tokens) {
  const stack = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = stack.pop();
      const a = stack.pop();
      if (t === '+') stack.push(a + b);
      else if (t === '-') stack.push(a - b);
      else if (t === '*') stack.push(a * b);
      else stack.push(Math.trunc(a / b));
    } else {
      stack.push(Number(t));
    }
  }
  return stack[0];
}`,
    cases: [
      { args: [['2', '1', '+', '3', '*']], display: 'tokens = ["2","1","+","3","*"]', expected: 9 },
      { args: [['4', '13', '5', '/', '+']], display: 'tokens = ["4","13","5","/","+"]', expected: 6 },
      { args: [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], display: 'tokens = 13 tokens', expected: 22 },
      { args: [['5']], display: 'tokens = ["5"]', expected: 5 },
      { args: [['3', '4', '-']], display: 'tokens = ["3","4","-"]', expected: -1, hidden: true },
      { args: [['-6', '3', '/']], display: 'tokens = ["-6","3","/"]', expected: -2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'minimum-add-to-make-parentheses-valid',
    title: 'Minimum Add to Make Parentheses Valid',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 75,
    tags: ['stack', 'greedy'],
    description: 'Return the minimum number of parentheses insertions needed to make string s valid.',
    whyPattern: 'Tracking unmatched open count (stack size) and unmatched closes counts exact missing brackets in O(n).',
    examples: ['Input: s = "())" Output: 1', 'Input: s = "(((" Output: 3'],
    hints: ['Hint 1: Increment open on "(", decrement open on ")" if open > 0.', 'Hint 2: Otherwise increment unmatchedClose.'],
    pseudocode: `open = 0, need = 0
for ch in s: if '(' open++ else if open > 0 open-- else need++
return open + need`,
    fnName: 'minAddToMakeValid',
    starterCode: `function minAddToMakeValid(s) {
  // TODO: count unmatched opens and unmatched closes
  return 0;
}`,
    solutionCode: `function minAddToMakeValid(s) {
  let open = 0, need = 0;
  for (const ch of s) {
    if (ch === '(') open++;
    else if (open > 0) open--;
    else need++;
  }
  return open + need;
}`,
    cases: [
      { args: ['())'], display: 's = "())"', expected: 1 },
      { args: ['((('], display: 's = "((("', expected: 3 },
      { args: ['()'], display: 's = "()"', expected: 0 },
      { args: ['()))(('], display: 's = "()))(("', expected: 4 },
      { args: [''], display: 's = ""', expected: 0, hidden: true },
      { args: [')('], display: 's = ")("', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'remove-all-adjacent-duplicates-in-string',
    title: 'Remove All Adjacent Duplicates In String',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'E',
    acceptance: 70,
    tags: ['stack', 'string'],
    description: 'Repeatedly remove adjacent duplicate pairs from s until no such duplicates remain.',
    whyPattern: 'Comparing each incoming character against the stack top handles cascading pair removals in O(n).',
    examples: ['Input: s = "abbaca" Output: "ca"', 'Input: s = "azxxzy" Output: "ay"'],
    hints: ['Hint 1: If stack top equals ch, pop; else push ch.', 'Hint 2: Join stack at the end.'],
    pseudocode: `stack = []
for ch in s: if stack.last == ch: stack.pop() else stack.push(ch)
return stack.join('')`,
    fnName: 'removeDuplicatesStr',
    starterCode: `function removeDuplicatesStr(s) {
  // TODO: collapse adjacent matching characters using a stack
  return '';
}`,
    solutionCode: `function removeDuplicatesStr(s) {
  const stack = [];
  for (const ch of s) {
    if (stack.length && stack[stack.length - 1] === ch) stack.pop();
    else stack.push(ch);
  }
  return stack.join('');
}`,
    cases: [
      { args: ['abbaca'], display: 's = "abbaca"', expected: 'ca' },
      { args: ['azxxzy'], display: 's = "azxxzy"', expected: 'ay' },
      { args: ['aa'], display: 's = "aa"', expected: '' },
      { args: ['a'], display: 's = "a"', expected: 'a' },
      { args: ['abba'], display: 's = "abba"', expected: '', hidden: true },
      { args: ['abcd'], display: 's = "abcd"', expected: 'abcd', hidden: true },
    ],
  }),
  buildProblem({
    id: 'asteroid-collision',
    title: 'Asteroid Collision',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 44,
    tags: ['stack', 'simulation'],
    description: 'Positive asteroids move right, negative move left. Equal size destroys both; smaller explodes. Return surviving asteroids.',
    whyPattern: 'Collisions happen only when stack top > 0 and incoming < 0, resolved cleanly with a stack while-loop.',
    examples: ['Input: asteroids = [5,10,-5] Output: [5,10]', 'Input: asteroids = [8,-8] Output: []'],
    hints: ['Hint 1: Collide only while stack.top > 0 && cur < 0.', 'Hint 2: Track whether incoming asteroid survived.'],
    pseudocode: `stack = []
for a in asteroids:
  alive = true
  while alive and a < 0 and stack.top > 0: collide
  if alive: stack.push(a)`,
    fnName: 'asteroidCollision',
    starterCode: `function asteroidCollision(asteroids) {
  // TODO: simulate right-vs-left collisions on a stack
  return [];
}`,
    solutionCode: `function asteroidCollision(asteroids) {
  const stack = [];
  for (const a of asteroids) {
    let alive = true;
    while (alive && a < 0 && stack.length && stack[stack.length - 1] > 0) {
      const top = stack[stack.length - 1];
      if (top < -a) {
        stack.pop();
      } else if (top === -a) {
        stack.pop();
        alive = false;
      } else {
        alive = false;
      }
    }
    if (alive) stack.push(a);
  }
  return stack;
}`,
    cases: [
      { args: [[5, 10, -5]], display: 'asteroids = [5,10,-5]', expected: [5, 10] },
      { args: [[8, -8]], display: 'asteroids = [8,-8]', expected: [] },
      { args: [[10, 2, -5]], display: 'asteroids = [10,2,-5]', expected: [10] },
      { args: [[-2, -1, 1, 2]], display: 'asteroids = [-2,-1,1,2]', expected: [-2, -1, 1, 2] },
      { args: [[1, -1, -2, -2]], display: 'asteroids = [1,-1,-2,-2]', expected: [-2, -2], hidden: true },
      { args: [[5]], display: 'asteroids = [5]', expected: [5], hidden: true },
    ],
  }),
  buildProblem({
    id: 'next-greater-element-i',
    title: 'Next Greater Element I',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'E',
    acceptance: 73,
    tags: ['stack', 'monotonic-stack'],
    description: 'For each element in nums1 (subset of nums2), find the next greater element to its right in nums2, or -1.',
    whyPattern: 'One monotonic decreasing stack pass over nums2 precomputes next-greater for every value in O(n).',
    examples: ['Input: nums1 = [4,1,2], nums2 = [1,3,4,2] Output: [-1,3,-1]', 'Input: nums1 = [2,4], nums2 = [1,2,3,4] Output: [3,-1]'],
    hints: ['Hint 1: Build nextMap while scanning nums2 with a decreasing stack.', 'Hint 2: Map each element in nums1 via nextMap.get(x) ?? -1.'],
    pseudocode: `next = Map, stack = []
for x in nums2:
  while stack and x > stack.top: next[stack.pop()] = x
  stack.push(x)
return nums1.map(x => next[x] ?? -1)`,
    fnName: 'nextGreaterElement',
    starterCode: `function nextGreaterElement(nums1, nums2) {
  // TODO: monotonic stack over nums2 + lookup for nums1
  return [];
}`,
    solutionCode: `function nextGreaterElement(nums1, nums2) {
  const next = new Map();
  const stack = [];
  for (const x of nums2) {
    while (stack.length && x > stack[stack.length - 1]) {
      next.set(stack.pop(), x);
    }
    stack.push(x);
  }
  return nums1.map((x) => next.get(x) ?? -1);
}`,
    cases: [
      { args: [[4, 1, 2], [1, 3, 4, 2]], display: 'nums1 = [4,1,2], nums2 = [1,3,4,2]', expected: [-1, 3, -1] },
      { args: [[2, 4], [1, 2, 3, 4]], display: 'nums1 = [2,4], nums2 = [1,2,3,4]', expected: [3, -1] },
      { args: [[1], [1]], display: 'nums1 = [1], nums2 = [1]', expected: [-1] },
      { args: [[3, 1], [3, 2, 1, 4]], display: 'nums1 = [3,1], nums2 = [3,2,1,4]', expected: [4, 4] },
      { args: [[2], [2, 1, 3]], display: 'nums1 = [2], nums2 = [2,1,3]', expected: [3], hidden: true },
      { args: [[5, 4], [5, 4, 3]], display: 'nums1 = [5,4], nums2 = [5,4,3]', expected: [-1, -1], hidden: true },
    ],
  }),
  buildProblem({
    id: 'largest-rectangle-in-histogram',
    title: 'Largest Rectangle in Histogram',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'H',
    acceptance: 46,
    tags: ['stack', 'monotonic-stack'],
    description: 'Given an array of bar heights (each width 1), return the area of the largest rectangle in the histogram.',
    whyPattern: 'An increasing stack tracks left boundaries; popping on a shorter bar reveals the exact right boundary in O(n).',
    examples: ['Input: heights = [2,1,5,6,2,3] Output: 10', 'Input: heights = [2,4] Output: 4'],
    hints: ['Hint 1: Append sentinel 0 height at the end to flush the stack.', 'Hint 2: On pop, width = stack empty ? i : i - stack.top - 1.'],
    pseudocode: `stack = [], best = 0
for i in 0..n (with sentinel 0):
  while stack and h[i] < h[stack.top]:
    height = h[stack.pop()]; width = stack empty ? i : i - stack.top - 1
    best = max(best, height * width)
  stack.push(i)`,
    fnName: 'largestRectangleArea',
    starterCode: `function largestRectangleArea(heights) {
  // TODO: monotonic increasing stack with sentinel bar
  return 0;
}`,
    solutionCode: `function largestRectangleArea(heights) {
  const stack = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const cur = i === heights.length ? 0 : heights[i];
    while (stack.length && cur < heights[stack[stack.length - 1]]) {
      const h = heights[stack.pop()];
      const w = stack.length === 0 ? i : i - stack[stack.length - 1] - 1;
      best = Math.max(best, h * w);
    }
    stack.push(i);
  }
  return best;
}`,
    cases: [
      { args: [[2, 1, 5, 6, 2, 3]], display: 'heights = [2,1,5,6,2,3]', expected: 10 },
      { args: [[2, 4]], display: 'heights = [2,4]', expected: 4 },
      { args: [[0]], display: 'heights = [0]', expected: 0 },
      { args: [[5, 5, 5]], display: 'heights = [5,5,5]', expected: 15 },
      { args: [[1, 2, 3, 4, 5]], display: 'heights = [1,2,3,4,5]', expected: 9, hidden: true },
      { args: [[6, 2, 5, 4, 5, 1, 6]], display: 'heights = [6,2,5,4,5,1,6]', expected: 12, hidden: true },
    ],
    xpReward: 200,
  }),
  buildProblem({
    id: 'baseball-game',
    title: 'Baseball Game',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'E',
    acceptance: 77,
    tags: ['stack', 'simulation'],
    description: 'Apply integer scores, "+" (sum last 2), "D" (double last), and "C" (invalidate last), then return total sum.',
    whyPattern: 'Stack history supports O(1) push, double, sum-of-top-2, and undo ("C").',
    examples: ['Input: ops = ["5","2","C","D","+"] Output: 30', 'Input: ops = ["5","-2","4","C","D","9","+","+"] Output: 27'],
    hints: ['Hint 1: Maintain score stack.', 'Hint 2: Sum remaining stack elements at the end.'],
    pseudocode: `for op in ops: handle C/D/+ or push Number(op); return sum(stack)`,
    fnName: 'calPoints',
    starterCode: `function calPoints(operations) {
  // TODO: simulate score stack operations
  return 0;
}`,
    solutionCode: `function calPoints(operations) {
  const stack = [];
  for (const op of operations) {
    if (op === 'C') stack.pop();
    else if (op === 'D') stack.push(stack[stack.length - 1] * 2);
    else if (op === '+') stack.push(stack[stack.length - 1] + stack[stack.length - 2]);
    else stack.push(Number(op));
  }
  return stack.reduce((a, b) => a + b, 0);
}`,
    cases: [
      { args: [['5', '2', 'C', 'D', '+']], display: 'ops = ["5","2","C","D","+"]', expected: 30 },
      { args: [['5', '-2', '4', 'C', 'D', '9', '+', '+']], display: 'ops = 8 items', expected: 27 },
      { args: [['1', 'C']], display: 'ops = ["1","C"]', expected: 0 },
      { args: [['10']], display: 'ops = ["10"]', expected: 10 },
      { args: [['-5', 'D', '+']], display: 'ops = ["-5","D","+"]', expected: -30, hidden: true },
      { args: [['3', '6', '+', 'D']], display: 'ops = ["3","6","+","D"]', expected: 36, hidden: true },
    ],
  }),
  buildProblem({
    id: 'simplify-path',
    title: 'Simplify Path',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 44,
    tags: ['stack', 'string'],
    description: 'Convert an absolute Unix-style file path into its canonical simplified path.',
    whyPattern: 'Directory stack handles ".." by popping the parent directory and ignores "." or empty segments.',
    examples: ['Input: path = "/home//foo/" Output: "/home/foo"', 'Input: path = "/../" Output: "/"'],
    hints: ['Hint 1: Split path on "/".', 'Hint 2: Pop on "..", ignore "" and ".", otherwise push segment.'],
    pseudocode: `stack = []
for part in path.split('/'):
  if part == '..': stack.pop()
  elif part and part != '.': stack.push(part)
return '/' + stack.join('/')`,
    fnName: 'simplifyPath',
    starterCode: `function simplifyPath(path) {
  // TODO: normalize Unix path segments with a stack
  return '/';
}`,
    solutionCode: `function simplifyPath(path) {
  const stack = [];
  for (const part of path.split('/')) {
    if (part === '..') stack.pop();
    else if (part && part !== '.') stack.push(part);
  }
  return '/' + stack.join('/');
}`,
    cases: [
      { args: ['/home/'], display: 'path = "/home/"', expected: '/home' },
      { args: ['/home//foo/'], display: 'path = "/home//foo/"', expected: '/home/foo' },
      { args: ['/home/user/Documents/../Pictures'], display: 'path = "/home/user/Documents/../Pictures"', expected: '/home/user/Pictures' },
      { args: ['/../'], display: 'path = "/../"', expected: '/' },
      { args: ['/a/./b/../../c/'], display: 'path = "/a/./b/../../c/"', expected: '/c', hidden: true },
      { args: ['/.../a/../b/c/../d/./'], display: 'path = "/.../a/../b/c/../d/./"', expected: '/.../b/d', hidden: true },
    ],
  }),
  buildProblem({
    id: 'decode-string',
    title: 'Decode String',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 60,
    tags: ['stack', 'string'],
    description: 'Decode an encoded string of form k[encoded_string], supporting nested brackets.',
    whyPattern: 'Saving outer string and repeat count onto stacks on "[" lets us expand nested blocks cleanly on "]".',
    examples: ['Input: s = "3[a]2[bc]" Output: "aaabcbc"', 'Input: s = "3[a2[c]]" Output: "accaccacc"'],
    hints: ['Hint 1: Track curStr and curNum.', 'Hint 2: On "[", push [curStr, curNum] and reset; on "]", pop and repeat.'],
    pseudocode: `for ch in s:
  digit -> update num; '[' -> push(str, num); ']' -> pop prev, k -> str = prev + str*k`,
    fnName: 'decodeString',
    starterCode: `function decodeString(s) {
  // TODO: decode nested k[...] blocks with stack
  return '';
}`,
    solutionCode: `function decodeString(s) {
  const stack = [];
  let cur = '', num = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') {
      num = num * 10 + Number(ch);
    } else if (ch === '[') {
      stack.push([cur, num]);
      cur = '';
      num = 0;
    } else if (ch === ']') {
      const [prev, k] = stack.pop();
      cur = prev + cur.repeat(k);
    } else {
      cur += ch;
    }
  }
  return cur;
}`,
    cases: [
      { args: ['3[a]2[bc]'], display: 's = "3[a]2[bc]"', expected: 'aaabcbc' },
      { args: ['3[a2[c]]'], display: 's = "3[a2[c]]"', expected: 'accaccacc' },
      { args: ['2[abc]3[cd]ef'], display: 's = "2[abc]3[cd]ef"', expected: 'abcabccdcdcdef' },
      { args: ['abc'], display: 's = "abc"', expected: 'abc' },
      { args: ['10[a]'], display: 's = "10[a]"', expected: 'aaaaaaaaaa', hidden: true },
      { args: ['2[a2[b]]'], display: 's = "2[a2[b]]"', expected: 'abbabb', hidden: true },
    ],
  }),
  buildProblem({
    id: 'validate-stack-sequences',
    title: 'Validate Stack Sequences',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 69,
    tags: ['stack', 'simulation'],
    description: 'Given distinct pushed and popped sequences, return true if popped could result from push/pop operations on an initially empty stack.',
    whyPattern: 'Greedily popping whenever stack top matches popped[j] simulates the exact unique valid sequence.',
    examples: ['Input: pushed = [1,2,3,4,5], popped = [4,5,3,2,1] Output: true', 'Input: pushed = [1,2,3,4,5], popped = [4,3,5,1,2] Output: false'],
    hints: ['Hint 1: Push each x from pushed onto stack.', 'Hint 2: While stack top === popped[j], pop and increment j.'],
    pseudocode: `stack=[], j=0
for x in pushed: stack.push(x); while stack.top == popped[j]: stack.pop(); j++
return stack.length == 0`,
    fnName: 'validateStackSequences',
    starterCode: `function validateStackSequences(pushed, popped) {
  // TODO: simulate greedy push/pop matching
  return false;
}`,
    solutionCode: `function validateStackSequences(pushed, popped) {
  const stack = [];
  let j = 0;
  for (const x of pushed) {
    stack.push(x);
    while (stack.length && stack[stack.length - 1] === popped[j]) {
      stack.pop();
      j++;
    }
  }
  return stack.length === 0;
}`,
    cases: [
      { args: [[1, 2, 3, 4, 5], [4, 5, 3, 2, 1]], display: 'pushed = 1..5, popped = [4,5,3,2,1]', expected: true },
      { args: [[1, 2, 3, 4, 5], [4, 3, 5, 1, 2]], display: 'pushed = 1..5, popped = [4,3,5,1,2]', expected: false },
      { args: [[1], [1]], display: 'pushed = [1], popped = [1]', expected: true },
      { args: [[1, 2], [2, 1]], display: 'pushed = [1,2], popped = [2,1]', expected: true },
      { args: [[1, 2, 3], [3, 1, 2]], display: 'pushed = [1,2,3], popped = [3,1,2]', expected: false, hidden: true },
      { args: [[2, 1, 0], [1, 2, 0]], display: 'pushed = [2,1,0], popped = [1,2,0]', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'score-of-parentheses',
    title: 'Score of Parentheses',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 64,
    tags: ['stack', 'parentheses'],
    description: '"()" scores 1, "AB" scores A+B, and "(A)" scores 2*A. Return the score of balanced parentheses string s.',
    whyPattern: 'Each nesting level tracks accumulated inner score on a stack and doubles it on ")".',
    examples: ['Input: s = "()" Output: 1', 'Input: s = "(()(()))" Output: 6'],
    hints: ['Hint 1: Seed stack = [0].', 'Hint 2: On "(", push 0; on ")", pop v and add Math.max(2 * v, 1) to new top.'],
    pseudocode: `stack = [0]
for ch in s:
  if '(': stack.push(0)
  else: v = stack.pop(); stack[top] += max(2 * v, 1)
return stack[0]`,
    fnName: 'scoreOfParentheses',
    starterCode: `function scoreOfParentheses(s) {
  // TODO: accumulate nested parenthesis scores on a stack
  return 0;
}`,
    solutionCode: `function scoreOfParentheses(s) {
  const stack = [0];
  for (const ch of s) {
    if (ch === '(') {
      stack.push(0);
    } else {
      const v = stack.pop();
      stack[stack.length - 1] += Math.max(2 * v, 1);
    }
  }
  return stack[0];
}`,
    cases: [
      { args: ['()'], display: 's = "()"', expected: 1 },
      { args: ['(())'], display: 's = "(())"', expected: 2 },
      { args: ['()()'], display: 's = "()()"', expected: 2 },
      { args: ['(()(()))'], display: 's = "(()(()))"', expected: 6 },
      { args: ['((()))'], display: 's = "((()))"', expected: 4, hidden: true },
      { args: ['()(()())'], display: 's = "()(()())"', expected: 5, hidden: true },
    ],
  }),
  buildProblem({
    id: 'remove-k-digits',
    title: 'Remove K Digits',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 34,
    tags: ['stack', 'monotonic-stack', 'greedy'],
    description: 'Given string num and integer k, remove k digits to form the smallest possible non-negative integer string.',
    whyPattern: 'Monotonic increasing digit stack pops larger preceding digits greedily whenever a smaller digit arrives.',
    examples: ['Input: num = "1432219", k = 3 Output: "1219"', 'Input: num = "10200", k = 1 Output: "200"'],
    hints: ['Hint 1: Pop while stack.top > ch && k > 0.', 'Hint 2: Trim remaining k from end and strip leading zeros.'],
    pseudocode: `for ch in num: while k > 0 and stack.top > ch: pop(); k--; push(ch)
trim k from end; strip leading '0'; return result or '0'`,
    fnName: 'removeKdigits',
    starterCode: `function removeKdigits(num, k) {
  // TODO: monotonic increasing stack of digits
  return '0';
}`,
    solutionCode: `function removeKdigits(num, k) {
  const stack = [];
  for (const ch of num) {
    while (k > 0 && stack.length && stack[stack.length - 1] > ch) {
      stack.pop();
      k--;
    }
    stack.push(ch);
  }
  while (k > 0) {
    stack.pop();
    k--;
  }
  const trimmed = stack.join('').replace(/^0+/, '');
  return trimmed || '0';
}`,
    cases: [
      { args: ['1432219', 3], display: 'num = "1432219", k = 3', expected: '1219' },
      { args: ['10200', 1], display: 'num = "10200", k = 1', expected: '200' },
      { args: ['10', 2], display: 'num = "10", k = 2', expected: '0' },
      { args: ['9', 1], display: 'num = "9", k = 1', expected: '0' },
      { args: ['112', 1], display: 'num = "112", k = 1', expected: '11', hidden: true },
      { args: ['12345', 2], display: 'num = "12345", k = 2', expected: '123', hidden: true },
    ],
  }),
  buildProblem({
    id: 'car-fleet',
    title: 'Car Fleet',
    patternId: 'stack',
    patternName: 'Stack',
    difficulty: 'M',
    acceptance: 52,
    tags: ['stack', 'monotonic-stack', 'sorting'],
    description: 'Cars drive toward target without passing. Return the number of car fleets that arrive at target.',
    whyPattern: 'Sorting cars closest-to-target first lets a monotonic arrival-time stack merge slower trailing cars.',
    examples: ['Input: target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3] Output: 3', 'Input: target = 10, position = [3], speed = [3] Output: 1'],
    hints: ['Hint 1: Sort cars by position descending.', 'Hint 2: Push arrival time = (target - pos) / speed only if strictly > stack top.'],
    pseudocode: `sort cars by position desc
for (pos, spd): t = (target - pos) / spd; if t > lastTime: fleets++; lastTime = t`,
    fnName: 'carFleet',
    starterCode: `function carFleet(target, position, speed) {
  // TODO: sort by position desc and track strictly increasing arrival times
  return 0;
}`,
    solutionCode: `function carFleet(target, position, speed) {
  const cars = position
    .map((p, i) => [p, (target - p) / speed[i]])
    .sort((a, b) => b[0] - a[0]);
  let fleets = 0, lastTime = 0;
  for (const [, time] of cars) {
    if (time > lastTime) {
      fleets++;
      lastTime = time;
    }
  }
  return fleets;
}`,
    cases: [
      { args: [12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]], display: 'target = 12, 5 cars', expected: 3 },
      { args: [10, [3], [3]], display: 'target = 10, pos = [3], speed = [3]', expected: 1 },
      { args: [100, [0, 2, 4], [4, 2, 1]], display: 'target = 100, 3 cars', expected: 1 },
      { args: [10, [], []], display: 'target = 10, no cars', expected: 0 },
      { args: [10, [6, 8], [3, 2]], display: 'target = 10, pos = [6,8], speed = [3,2]', expected: 2, hidden: true },
      { args: [10, [0, 4, 2], [2, 1, 3]], display: 'target = 10, pos = [0,4,2], speed = [2,1,3]', expected: 1, hidden: true },
    ],
  }),
];

export const TREES_PROBLEMS: Problem[] = [
  buildProblem({
    id: 'maximum-depth-of-binary-tree',
    title: 'Maximum Depth of Binary Tree',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'E',
    acceptance: 76,
    tags: ['trees', 'dfs'],
    description: 'Given a binary tree as a level-order array tree (-1 means null), return its maximum depth.',
    whyPattern: 'Recursive DFS computes 1 + max(depth(left), depth(right)) from bottom-up base cases.',
    examples: ['Input: tree = [3,9,20,-1,-1,15,7] Output: 3', 'Input: tree = [1,-1,2] Output: 2'],
    hints: ['Hint 1: Children of index i are at 2*i + 1 and 2*i + 2.', 'Hint 2: Base case: i >= tree.length || tree[i] === -1 returns 0.'],
    pseudocode: `dfs(i): if i >= n or tree[i] == -1 return 0
return 1 + max(dfs(2*i+1), dfs(2*i+2))`,
    fnName: 'maxDepth',
    starterCode: `function maxDepth(tree) {
  // Note: -1 represents null in level-order array tree
  // TODO: return maximum depth via DFS
  return 0;
}`,
    solutionCode: `function maxDepth(tree) {
  const dfs = (i) => {
    if (i >= tree.length || tree[i] === -1) return 0;
    return 1 + Math.max(dfs(2 * i + 1), dfs(2 * i + 2));
  };
  return dfs(0);
}`,
    cases: [
      { args: [[3, 9, 20, -1, -1, 15, 7]], display: 'tree = [3,9,20,-1,-1,15,7]', expected: 3 },
      { args: [[1, -1, 2]], display: 'tree = [1,-1,2]', expected: 2 },
      { args: [[]], display: 'tree = []', expected: 0 },
      { args: [[1]], display: 'tree = [1]', expected: 1 },
      { args: [[1, 2, 3, 4]], display: 'tree = [1,2,3,4]', expected: 3, hidden: true },
      { args: [[1, 2, -1, 3]], display: 'tree = [1,2,-1,3]', expected: 3, hidden: true },
    ],
  }),
  buildProblem({
    id: 'invert-binary-tree',
    title: 'Invert Binary Tree',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'E',
    acceptance: 78,
    tags: ['trees', 'bfs', 'dfs'],
    description: 'Given a complete-index binary tree array (-1 means null), invert it by swapping left and right subtrees at every node.',
    whyPattern: 'Each level segment reverses left-to-right when mirroring a binary tree.',
    examples: ['Input: tree = [4,2,7,1,3,6,9] Output: [4,7,2,9,6,3,1]', 'Input: tree = [2,1,3] Output: [2,3,1]'],
    hints: ['Hint 1: Swap children recursively or reverse each power-of-2 level.', 'Hint 2: Pad missing slots if needed or swap subtrees cleanly.'],
    pseudocode: `for each level of size 2^d: reverse slice of tree`,
    fnName: 'invertTree',
    starterCode: `function invertTree(tree) {
  // TODO: mirror left and right subtrees at every level
  return tree;
}`,
    solutionCode: `function invertTree(tree) {
  if (!tree.length) return [];
  const res = [...tree];
  let start = 0, size = 1;
  while (start < res.length) {
    const end = Math.min(res.length, start + size);
    if (end - start === size) {
      let l = start, r = end - 1;
      while (l < r) {
        [res[l], res[r]] = [res[r], res[l]];
        l++; r--;
      }
    }
    start += size;
    size *= 2;
  }
  return res;
}`,
    cases: [
      { args: [[4, 2, 7, 1, 3, 6, 9]], display: 'tree = [4,2,7,1,3,6,9]', expected: [4, 7, 2, 9, 6, 3, 1] },
      { args: [[2, 1, 3]], display: 'tree = [2,1,3]', expected: [2, 3, 1] },
      { args: [[]], display: 'tree = []', expected: [] },
      { args: [[1]], display: 'tree = [1]', expected: [1] },
      { args: [[1, 2, -1]], display: 'tree = [1,2,-1]', expected: [1, -1, 2], hidden: true },
      { args: [[5, 3, 8, 1, 4, 7, 9]], display: 'tree = 7 nodes', expected: [5, 8, 3, 9, 7, 4, 1], hidden: true },
    ],
  }),
  buildProblem({
    id: 'same-tree',
    title: 'Same Tree',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'E',
    acceptance: 63,
    tags: ['trees', 'dfs'],
    description: 'Given two binary trees p and q as level-order arrays (-1 means null), return true if they are structurally identical with equal node values.',
    whyPattern: 'Co-traversing both trees checks root equality and recurses on (left, left) and (right, right).',
    examples: ['Input: p = [1,2,3], q = [1,2,3] Output: true', 'Input: p = [1,2], q = [1,-1,2] Output: false'],
    hints: ['Hint 1: Both null -> true; one null -> false.', 'Hint 2: Values must match and subtrees must match.'],
    pseudocode: `same(i): if both null return true; if one null or p[i] != q[i] return false; return same(2i+1) && same(2i+2)`,
    fnName: 'isSameTree',
    starterCode: `function isSameTree(p, q) {
  // TODO: compare both trees via synchronized DFS
  return false;
}`,
    solutionCode: `function isSameTree(p, q) {
  const dfs = (i) => {
    const pv = i < p.length ? p[i] : -1;
    const qv = i < q.length ? q[i] : -1;
    if (pv === -1 && qv === -1) return true;
    if (pv !== qv) return false;
    return dfs(2 * i + 1) && dfs(2 * i + 2);
  };
  return dfs(0);
}`,
    cases: [
      { args: [[1, 2, 3], [1, 2, 3]], display: 'p = [1,2,3], q = [1,2,3]', expected: true },
      { args: [[1, 2], [1, -1, 2]], display: 'p = [1,2], q = [1,-1,2]', expected: false },
      { args: [[1, 2, 1], [1, 1, 2]], display: 'p = [1,2,1], q = [1,1,2]', expected: false },
      { args: [[], []], display: 'p = [], q = []', expected: true },
      { args: [[1, -1], [1]], display: 'p = [1,-1], q = [1]', expected: true, hidden: true },
      { args: [[5, 6], [5, 7]], display: 'p = [5,6], q = [5,7]', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'symmetric-tree',
    title: 'Symmetric Tree',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'E',
    acceptance: 58,
    tags: ['trees', 'dfs'],
    description: 'Given a binary tree array (-1 means null), return true if it is a mirror of itself around its center.',
    whyPattern: 'Mirror DFS verifies left.val == right.val, mirror(left.left, right.right), and mirror(left.right, right.left).',
    examples: ['Input: tree = [1,2,2,3,4,4,3] Output: true', 'Input: tree = [1,2,2,-1,3,-1,3] Output: false'],
    hints: ['Hint 1: Compare pair of indices (a, b) starting at (1, 2).', 'Hint 2: Recurse on (2a+1, 2b+2) and (2a+2, 2b+1).'],
    pseudocode: `mirror(a, b): check val[a] == val[b] && mirror(2a+1, 2b+2) && mirror(2a+2, 2b+1)`,
    fnName: 'isSymmetric',
    starterCode: `function isSymmetric(tree) {
  // TODO: verify left and right subtrees are mirror images
  return false;
}`,
    solutionCode: `function isSymmetric(tree) {
  const val = (i) => (i < tree.length ? tree[i] : -1);
  const mirror = (a, b) => {
    const va = val(a), vb = val(b);
    if (va === -1 && vb === -1) return true;
    if (va !== vb) return false;
    return mirror(2 * a + 1, 2 * b + 2) && mirror(2 * a + 2, 2 * b + 1);
  };
  return tree.length === 0 || mirror(1, 2);
}`,
    cases: [
      { args: [[1, 2, 2, 3, 4, 4, 3]], display: 'tree = [1,2,2,3,4,4,3]', expected: true },
      { args: [[1, 2, 2, -1, 3, -1, 3]], display: 'tree = [1,2,2,-1,3,-1,3]', expected: false },
      { args: [[1]], display: 'tree = [1]', expected: true },
      { args: [[]], display: 'tree = []', expected: true },
      { args: [[1, 2, 2]], display: 'tree = [1,2,2]', expected: true, hidden: true },
      { args: [[1, 2, 3]], display: 'tree = [1,2,3]', expected: false, hidden: true },
    ],
  }),
  buildProblem({
    id: 'binary-tree-level-order-traversal',
    title: 'Binary Tree Level Order Traversal',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'M',
    acceptance: 69,
    tags: ['trees', 'bfs'],
    description: 'Given a binary tree array (-1 means null), return its non-null node values grouped level by level.',
    whyPattern: 'BFS processes all nodes at queue.length before descending to the next level.',
    examples: ['Input: tree = [3,9,20,-1,-1,15,7] Output: [[3],[9,20],[15,7]]', 'Input: tree = [1] Output: [[1]]'],
    hints: ['Hint 1: Queue starts with root index 0 if non-null.', 'Hint 2: Loop levelSize = queue.length per level.'],
    pseudocode: `q = [0]; while q: collect level values, enqueue non-null children`,
    fnName: 'levelOrder',
    starterCode: `function levelOrder(tree) {
  // TODO: BFS level-by-level traversal
  return [];
}`,
    solutionCode: `function levelOrder(tree) {
  if (!tree.length || tree[0] === -1) return [];
  const res = [];
  let q = [0];
  while (q.length) {
    const level = [];
    const next = [];
    for (const i of q) {
      level.push(tree[i]);
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < tree.length && tree[l] !== -1) next.push(l);
      if (r < tree.length && tree[r] !== -1) next.push(r);
    }
    res.push(level);
    q = next;
  }
  return res;
}`,
    cases: [
      { args: [[3, 9, 20, -1, -1, 15, 7]], display: 'tree = [3,9,20,-1,-1,15,7]', expected: [[3], [9, 20], [15, 7]] },
      { args: [[1]], display: 'tree = [1]', expected: [[1]] },
      { args: [[]], display: 'tree = []', expected: [] },
      { args: [[1, 2, 3, 4, -1, -1, 5]], display: 'tree = [1,2,3,4,-1,-1,5]', expected: [[1], [2, 3], [4, 5]] },
      { args: [[1, -1, 2]], display: 'tree = [1,-1,2]', expected: [[1], [2]], hidden: true },
      { args: [[5, 3, 8, 1, 4]], display: 'tree = [5,3,8,1,4]', expected: [[5], [3, 8], [1, 4]], hidden: true },
    ],
  }),
  buildProblem({
    id: 'binary-tree-inorder-traversal',
    title: 'Binary Tree Inorder Traversal',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'E',
    acceptance: 77,
    tags: ['trees', 'dfs', 'inorder'],
    description: 'Given a binary tree array (-1 means null), return the inorder (left -> root -> right) traversal of node values.',
    whyPattern: 'Recursive DFS visits left subtree, records node, then visits right subtree in O(n).',
    examples: ['Input: tree = [1,-1,2,-1,-1,3] Output: [1,3,2]', 'Input: tree = [4,2,6,1,3,5,7] Output: [1,2,3,4,5,6,7]'],
    hints: ['Hint 1: Recurse on 2*i + 1 before pushing tree[i].', 'Hint 2: Recurse on 2*i + 2 afterward.'],
    pseudocode: `inorder(i): if null return; inorder(2i+1); push tree[i]; inorder(2i+2)`,
    fnName: 'inorderTraversal',
    starterCode: `function inorderTraversal(tree) {
  // TODO: left -> root -> right traversal
  return [];
}`,
    solutionCode: `function inorderTraversal(tree) {
  const res = [];
  const dfs = (i) => {
    if (i >= tree.length || tree[i] === -1) return;
    dfs(2 * i + 1);
    res.push(tree[i]);
    dfs(2 * i + 2);
  };
  dfs(0);
  return res;
}`,
    cases: [
      { args: [[1, -1, 2, -1, -1, 3]], display: 'tree = [1,-1,2,-1,-1,3]', expected: [1, 3, 2] },
      { args: [[4, 2, 6, 1, 3, 5, 7]], display: 'tree = [4,2,6,1,3,5,7]', expected: [1, 2, 3, 4, 5, 6, 7] },
      { args: [[]], display: 'tree = []', expected: [] },
      { args: [[1]], display: 'tree = [1]', expected: [1] },
      { args: [[2, 1, 3]], display: 'tree = [2,1,3]', expected: [1, 2, 3], hidden: true },
      { args: [[10, 5, -1, 2]], display: 'tree = [10,5,-1,2]', expected: [2, 5, 10], hidden: true },
    ],
  }),
  buildProblem({
    id: 'diameter-of-binary-tree',
    title: 'Diameter of Binary Tree',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'E',
    acceptance: 62,
    tags: ['trees', 'dfs'],
    description: 'Return the length (in edges) of the longest path between any two nodes in the tree (-1 means null).',
    whyPattern: 'At each node, candidate diameter is leftHeight + rightHeight while returning 1 + max(leftHeight, rightHeight).',
    examples: ['Input: tree = [1,2,3,4,5] Output: 3', 'Input: tree = [1,2] Output: 1'],
    hints: ['Hint 1: Maintain a global best diameter variable.', 'Hint 2: Height helper updates best = max(best, lh + rh).'],
    pseudocode: `best = 0
height(i): if null return 0; l=height(2i+1), r=height(2i+2); best=max(best, l+r); return 1+max(l,r)`,
    fnName: 'diameterOfBinaryTree',
    starterCode: `function diameterOfBinaryTree(tree) {
  // TODO: update diameter = max(leftH + rightH) during height DFS
  return 0;
}`,
    solutionCode: `function diameterOfBinaryTree(tree) {
  let best = 0;
  const height = (i) => {
    if (i >= tree.length || tree[i] === -1) return 0;
    const l = height(2 * i + 1);
    const r = height(2 * i + 2);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  };
  height(0);
  return best;
}`,
    cases: [
      { args: [[1, 2, 3, 4, 5]], display: 'tree = [1,2,3,4,5]', expected: 3 },
      { args: [[1, 2]], display: 'tree = [1,2]', expected: 1 },
      { args: [[1]], display: 'tree = [1]', expected: 0 },
      { args: [[]], display: 'tree = []', expected: 0 },
      { args: [[1, 2, 3, 4, 5, -1, -1, 6]], display: 'tree = deep left branch', expected: 4, hidden: true },
      { args: [[1, 2, 3]], display: 'tree = [1,2,3]', expected: 2, hidden: true },
    ],
  }),
  buildProblem({
    id: 'balanced-binary-tree',
    title: 'Balanced Binary Tree',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'E',
    acceptance: 54,
    tags: ['trees', 'dfs'],
    description: 'Return true if the binary tree (-1 means null) is height-balanced (subtree depths differ by at most 1 everywhere).',
    whyPattern: 'Bottom-up height check returns -1 immediately on imbalance, checking the whole tree in O(n).',
    examples: ['Input: tree = [3,9,20,-1,-1,15,7] Output: true', 'Input: tree = [1,2,2,3,3,-1,-1,4,4] Output: false'],
    hints: ['Hint 1: Return -1 if either subtree is unbalanced or |l - r| > 1.', 'Hint 2: Check height(0) !== -1.'],
    pseudocode: `check(i): if null return 0; l=check(2i+1), r=check(2i+2); if l==-1 or r==-1 or |l-r|>1 return -1; return 1+max(l,r)`,
    fnName: 'isBalanced',
    starterCode: `function isBalanced(tree) {
  // TODO: bottom-up height balance check
  return false;
}`,
    solutionCode: `function isBalanced(tree) {
  const check = (i) => {
    if (i >= tree.length || tree[i] === -1) return 0;
    const l = check(2 * i + 1);
    if (l === -1) return -1;
    const r = check(2 * i + 2);
    if (r === -1 || Math.abs(l - r) > 1) return -1;
    return 1 + Math.max(l, r);
  };
  return check(0) !== -1;
}`,
    cases: [
      { args: [[3, 9, 20, -1, -1, 15, 7]], display: 'tree = [3,9,20,-1,-1,15,7]', expected: true },
      { args: [[1, 2, 2, 3, 3, -1, -1, 4, 4]], display: 'tree = [1,2,2,3,3,-1,-1,4,4]', expected: false },
      { args: [[]], display: 'tree = []', expected: true },
      { args: [[1, 2, -1, 3]], display: 'tree = [1,2,-1,3]', expected: false },
      { args: [[1, 2, 3]], display: 'tree = [1,2,3]', expected: true, hidden: true },
      { args: [[1]], display: 'tree = [1]', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'path-sum',
    title: 'Path Sum',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'E',
    acceptance: 52,
    tags: ['trees', 'dfs'],
    description: 'Return true if the tree (-1 means null) has a root-to-leaf path adding up to targetSum.',
    whyPattern: 'Passing remainingSum - node.val down DFS checks leaf equality cleanly at terminal nodes.',
    examples: ['Input: tree = [5,4,8,11,-1,13,4,7,2,-1,-1,-1,-1,-1,1], targetSum = 22 Output: true', 'Input: tree = [1,2,3], targetSum = 5 Output: false'],
    hints: ['Hint 1: A node is a leaf iff both children are null (-1 or out of bounds).', 'Hint 2: At a leaf, check rem === tree[i].'],
    pseudocode: `dfs(i, rem):
  if null return false
  if leaf: return rem == tree[i]
  return dfs(2i+1, rem - tree[i]) || dfs(2i+2, rem - tree[i])`,
    fnName: 'hasPathSum',
    starterCode: `function hasPathSum(tree, targetSum) {
  // TODO: check root-to-leaf path sums via DFS
  return false;
}`,
    solutionCode: `function hasPathSum(tree, targetSum) {
  const isNull = (i) => i >= tree.length || tree[i] === -1;
  const dfs = (i, rem) => {
    if (isNull(i)) return false;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (isNull(l) && isNull(r)) return rem === tree[i];
    return dfs(l, rem - tree[i]) || dfs(r, rem - tree[i]);
  };
  return dfs(0, targetSum);
}`,
    cases: [
      { args: [[5, 4, 8, 11, -1, 13, 4, 7, 2, -1, -1, -1, -1, -1, 1], 22], display: 'tree = 15 items, targetSum = 22', expected: true },
      { args: [[1, 2, 3], 5], display: 'tree = [1,2,3], targetSum = 5', expected: false },
      { args: [[], 0], display: 'tree = [], targetSum = 0', expected: false },
      { args: [[1, 2], 1], display: 'tree = [1,2], targetSum = 1', expected: false },
      { args: [[5], 5], display: 'tree = [5], targetSum = 5', expected: true, hidden: true },
      { args: [[1, 2, 3], 4], display: 'tree = [1,2,3], targetSum = 4', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'validate-binary-search-tree',
    title: 'Validate Binary Search Tree',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'M',
    acceptance: 34,
    tags: ['trees', 'bst', 'dfs'],
    description: 'Given a binary tree array (-1 means null), determine if it is a valid Binary Search Tree.',
    whyPattern: 'Propagating strict (min, max) bounds down DFS verifies every descendant obeys BST ordering.',
    examples: ['Input: tree = [2,1,3] Output: true', 'Input: tree = [5,1,4,-1,-1,3,6] Output: false'],
    hints: ['Hint 1: Left child must lie in (low, nodeVal); right child in (nodeVal, high).', 'Hint 2: Start root with (-Infinity, Infinity).'],
    pseudocode: `valid(i, lo, hi):
  if null return true
  if tree[i] <= lo or tree[i] >= hi return false
  return valid(2i+1, lo, tree[i]) && valid(2i+2, tree[i], hi)`,
    fnName: 'isValidBST',
    starterCode: `function isValidBST(tree) {
  // TODO: propagate strict (min, max) range bounds
  return false;
}`,
    solutionCode: `function isValidBST(tree) {
  const dfs = (i, lo, hi) => {
    if (i >= tree.length || tree[i] === -1) return true;
    const v = tree[i];
    if (v <= lo || v >= hi) return false;
    return dfs(2 * i + 1, lo, v) && dfs(2 * i + 2, v, hi);
  };
  return dfs(0, -Infinity, Infinity);
}`,
    cases: [
      { args: [[2, 1, 3]], display: 'tree = [2,1,3]', expected: true },
      { args: [[5, 1, 4, -1, -1, 3, 6]], display: 'tree = [5,1,4,-1,-1,3,6]', expected: false },
      { args: [[10, 5, 15, -1, -1, 6, 20]], display: 'tree = [10,5,15,-1,-1,6,20]', expected: false },
      { args: [[1]], display: 'tree = [1]', expected: true },
      { args: [[2, 2, 2]], display: 'tree = [2,2,2]', expected: false, hidden: true },
      { args: [[8, 3, 10, 1, 6, -1, 14]], display: 'tree = [8,3,10,1,6,-1,14]', expected: true, hidden: true },
    ],
  }),
  buildProblem({
    id: 'lowest-common-ancestor-of-a-bst',
    title: 'Lowest Common Ancestor of a BST',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'M',
    acceptance: 66,
    tags: ['trees', 'bst'],
    description: 'Given a valid BST array (-1 means null) and two node values p and q, return the value of their lowest common ancestor.',
    whyPattern: 'BST ordering lets us walk downward until p and q split across the current node in O(h) time.',
    examples: ['Input: tree = [6,2,8,0,4,7,9], p = 2, q = 8 Output: 6', 'Input: tree = [6,2,8,0,4,7,9], p = 2, q = 4 Output: 2'],
    hints: ['Hint 1: If both p and q < cur, go left (2i + 1).', 'Hint 2: If both > cur, go right (2i + 2); otherwise cur is LCA.'],
    pseudocode: `i = 0; while valid:
  if p < tree[i] and q < tree[i]: i = 2i + 1
  elif p > tree[i] and q > tree[i]: i = 2i + 2
  else return tree[i]`,
    fnName: 'lowestCommonAncestorBST',
    starterCode: `function lowestCommonAncestorBST(tree, p, q) {
  // TODO: walk down BST until p and q split
  return 0;
}`,
    solutionCode: `function lowestCommonAncestorBST(tree, p, q) {
  let i = 0;
  while (i < tree.length && tree[i] !== -1) {
    const v = tree[i];
    if (p < v && q < v) i = 2 * i + 1;
    else if (p > v && q > v) i = 2 * i + 2;
    else return v;
  }
  return -1;
}`,
    cases: [
      { args: [[6, 2, 8, 0, 4, 7, 9], 2, 8], display: 'tree = BST, p = 2, q = 8', expected: 6 },
      { args: [[6, 2, 8, 0, 4, 7, 9], 2, 4], display: 'tree = BST, p = 2, q = 4', expected: 2 },
      { args: [[2, 1], 2, 1], display: 'tree = [2,1], p = 2, q = 1', expected: 2 },
      { args: [[6, 2, 8, 0, 4, 7, 9], 7, 9], display: 'tree = BST, p = 7, q = 9', expected: 8 },
      { args: [[6, 2, 8, 0, 4, 7, 9], 0, 4], display: 'tree = BST, p = 0, q = 4', expected: 2, hidden: true },
      { args: [[6, 2, 8, 0, 4, 7, 9], 0, 9], display: 'tree = BST, p = 0, q = 9', expected: 6, hidden: true },
    ],
  }),
  buildProblem({
    id: 'kth-smallest-element-in-a-bst',
    title: 'Kth Smallest Element in a BST',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'M',
    acceptance: 74,
    tags: ['trees', 'bst', 'inorder'],
    description: 'Given a valid BST array (-1 means null) and integer k (1-indexed), return the kth smallest value.',
    whyPattern: 'Inorder traversal of a BST visits values in sorted ascending order, stopping at the kth node.',
    examples: ['Input: tree = [3,1,4,-1,2], k = 1 Output: 1', 'Input: tree = [5,3,6,2,4,-1,-1,1], k = 3 Output: 3'],
    hints: ['Hint 1: Perform inorder traversal (left, root, right).', 'Hint 2: Decrement k on each visited node and return when k === 0.'],
    pseudocode: `inorder(i): recurse left; if --k == 0 ans = tree[i]; recurse right`,
    fnName: 'kthSmallest',
    starterCode: `function kthSmallest(tree, k) {
  // TODO: return kth element during inorder traversal
  return -1;
}`,
    solutionCode: `function kthSmallest(tree, k) {
  let rem = k, ans = -1;
  const dfs = (i) => {
    if (i >= tree.length || tree[i] === -1 || rem <= 0) return;
    dfs(2 * i + 1);
    rem--;
    if (rem === 0) { ans = tree[i]; return; }
    dfs(2 * i + 2);
  };
  dfs(0);
  return ans;
}`,
    cases: [
      { args: [[3, 1, 4, -1, 2], 1], display: 'tree = [3,1,4,-1,2], k = 1', expected: 1 },
      { args: [[5, 3, 6, 2, 4, -1, -1, 1], 3], display: 'tree = BST, k = 3', expected: 3 },
      { args: [[2, 1, 3], 2], display: 'tree = [2,1,3], k = 2', expected: 2 },
      { args: [[1], 1], display: 'tree = [1], k = 1', expected: 1 },
      { args: [[5, 3, 6, 2, 4, -1, -1, 1], 6], display: 'tree = BST, k = 6', expected: 6, hidden: true },
      { args: [[4, 2, 6, 1, 3], 4], display: 'tree = [4,2,6,1,3], k = 4', expected: 4, hidden: true },
    ],
  }),
  buildProblem({
    id: 'binary-tree-right-side-view',
    title: 'Binary Tree Right Side View',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'M',
    acceptance: 64,
    tags: ['trees', 'bfs'],
    description: 'Return the values of nodes visible when looking at the binary tree (-1 means null) from the right side, top to bottom.',
    whyPattern: 'BFS collects the last non-null element on each depth level.',
    examples: ['Input: tree = [1,2,3,-1,5,-1,4] Output: [1,3,4]', 'Input: tree = [1,-1,3] Output: [1,3]'],
    hints: ['Hint 1: Run level-order BFS.', 'Hint 2: Push the last element of each level to result.'],
    pseudocode: `for each BFS level: push level[level.length - 1]`,
    fnName: 'rightSideView',
    starterCode: `function rightSideView(tree) {
  // TODO: capture rightmost node of every BFS level
  return [];
}`,
    solutionCode: `function rightSideView(tree) {
  if (!tree.length || tree[0] === -1) return [];
  const res = [];
  let q = [0];
  while (q.length) {
    res.push(tree[q[q.length - 1]]);
    const next = [];
    for (const i of q) {
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < tree.length && tree[l] !== -1) next.push(l);
      if (r < tree.length && tree[r] !== -1) next.push(r);
    }
    q = next;
  }
  return res;
}`,
    cases: [
      { args: [[1, 2, 3, -1, 5, -1, 4]], display: 'tree = [1,2,3,-1,5,-1,4]', expected: [1, 3, 4] },
      { args: [[1, -1, 3]], display: 'tree = [1,-1,3]', expected: [1, 3] },
      { args: [[]], display: 'tree = []', expected: [] },
      { args: [[1, 2, -1, 4]], display: 'tree = [1,2,-1,4]', expected: [1, 2, 4] },
      { args: [[5]], display: 'tree = [5]', expected: [5], hidden: true },
      { args: [[1, 2, 3, 4]], display: 'tree = [1,2,3,4]', expected: [1, 3, 4], hidden: true },
    ],
  }),
  buildProblem({
    id: 'count-good-nodes-in-binary-tree',
    title: 'Count Good Nodes in Binary Tree',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'M',
    acceptance: 73,
    tags: ['trees', 'dfs'],
    description: 'A node X in tree (-1 means null) is good if no node on the path from root to X has a value strictly greater than X.',
    whyPattern: 'Passing maxSoFar down root-to-leaf DFS evaluates each node against its ancestor maximum in O(n).',
    examples: ['Input: tree = [3,1,4,3,-1,1,5] Output: 4', 'Input: tree = [3,3,-1,4,2] Output: 3'],
    hints: ['Hint 1: Node i is good if tree[i] >= maxSoFar.', 'Hint 2: Pass Math.max(maxSoFar, tree[i]) to children.'],
    pseudocode: `dfs(i, maxVal):
  if null return 0
  good = tree[i] >= maxVal ? 1 : 0
  nextMax = max(maxVal, tree[i])
  return good + dfs(2i+1, nextMax) + dfs(2i+2, nextMax)`,
    fnName: 'goodNodes',
    starterCode: `function goodNodes(tree) {
  // TODO: pass path maximum downward in DFS
  return 0;
}`,
    solutionCode: `function goodNodes(tree) {
  const dfs = (i, maxVal) => {
    if (i >= tree.length || tree[i] === -1) return 0;
    const good = tree[i] >= maxVal ? 1 : 0;
    const nextMax = Math.max(maxVal, tree[i]);
    return good + dfs(2 * i + 1, nextMax) + dfs(2 * i + 2, nextMax);
  };
  return dfs(0, -Infinity);
}`,
    cases: [
      { args: [[3, 1, 4, 3, -1, 1, 5]], display: 'tree = [3,1,4,3,-1,1,5]', expected: 4 },
      { args: [[3, 3, -1, 4, 2]], display: 'tree = [3,3,-1,4,2]', expected: 3 },
      { args: [[1]], display: 'tree = [1]', expected: 1 },
      { args: [[]], display: 'tree = []', expected: 0 },
      { args: [[9, 3, 6]], display: 'tree = [9,3,6]', expected: 1, hidden: true },
      { args: [[1, 2, 3, 4, 5]], display: 'tree = [1,2,3,4,5]', expected: 5, hidden: true },
    ],
  }),
  buildProblem({
    id: 'binary-tree-maximum-path-sum',
    title: 'Binary Tree Maximum Path Sum',
    patternId: 'trees',
    patternName: 'Trees',
    difficulty: 'H',
    acceptance: 40,
    tags: ['trees', 'dfs'],
    description: 'Return the maximum path sum of any non-empty path in the tree (-1001 means null).',
    whyPattern: 'Each DFS frame combines left + root + right for the global answer while returning root + max(left, right, 0) upward.',
    examples: ['Input: tree = [1,2,3] Output: 6', 'Input: tree = [-10,9,20,-1001,-1001,15,7] Output: 42'],
    hints: ['Hint 1: Clamp negative child gains with Math.max(0, gain).', 'Hint 2: Update best = max(best, val + leftGain + rightGain).'],
    pseudocode: `best = -Infinity
gain(i): if null return 0; l=max(0,gain(2i+1)), r=max(0,gain(2i+2))
best=max(best, val+l+r); return val+max(l,r)`,
    fnName: 'maxPathSum',
    starterCode: `function maxPathSum(tree) {
  // Note: -1001 represents null in this tree
  // TODO: compute max path sum via post-order DFS
  return 0;
}`,
    solutionCode: `function maxPathSum(tree) {
  if (!tree.length || tree[0] === -1001) return 0;
  let best = -Infinity;
  const gain = (i) => {
    if (i >= tree.length || tree[i] === -1001) return 0;
    const l = Math.max(0, gain(2 * i + 1));
    const r = Math.max(0, gain(2 * i + 2));
    best = Math.max(best, tree[i] + l + r);
    return tree[i] + Math.max(l, r);
  };
  gain(0);
  return best;
}`,
    cases: [
      { args: [[1, 2, 3]], display: 'tree = [1,2,3]', expected: 6 },
      { args: [[-10, 9, 20, -1001, -1001, 15, 7]], display: 'tree = [-10,9,20,null,null,15,7]', expected: 42 },
      { args: [[-3]], display: 'tree = [-3]', expected: -3 },
      { args: [[2, -1]], display: 'tree = [2,-1]', expected: 2 },
      { args: [[5, 4, 8, 11, -1001, 13, 4]], display: 'tree = 7 nodes', expected: 41, hidden: true },
      { args: [[-2, -1, -3]], display: 'tree = [-2,-1,-3]', expected: -1, hidden: true },
    ],
    xpReward: 210,
  }),
];
