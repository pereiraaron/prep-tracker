import type { QuestionSource } from "../questions";
import type { Difficulty, PrepCategory } from "../types";
import type { InterviewOutcome, InterviewStatus, InterviewType } from "../interviews";

/** A sample question. Dates are assigned when the demo database is built, relative to today. */
export interface SeedQuestion {
  title: string;
  category: PrepCategory;
  difficulty?: Difficulty;
  topics: string[];
  source?: QuestionSource;
  url?: string;
  tags?: string[];
  companyTags?: string[];
  starred?: boolean;
  notes?: string;
  solutions?: string[];
}

// ---- Solved questions ----

export const SOLVED: SeedQuestion[] = [
  {
    title: "Two Sum",
    category: "dsa",
    difficulty: "easy",
    topics: ["arrays", "hash map"],
    source: "leetcode",
    url: "https://leetcode.com/problems/two-sum/",
    tags: ["top-interview"],
    companyTags: ["Google", "Amazon", "Meta"],
    notes: "Store each number's index as you go; check for the complement before inserting so the same element isn't used twice.",
    solutions: [
      `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    ],
  },
  {
    title: "Longest Substring Without Repeating Characters",
    category: "dsa",
    difficulty: "medium",
    topics: ["strings", "sliding window", "hash map"],
    source: "leetcode",
    url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    tags: ["top-interview", "revisit"],
    companyTags: ["Amazon", "Microsoft"],
    starred: true,
    notes: "Jump the left pointer straight past the last occurrence instead of shrinking one step at a time.",
    solutions: [
      `function lengthOfLongestSubstring(s) {
  const last = new Map();
  let best = 0;
  let left = 0;
  for (let right = 0; right < s.length; right++) {
    if (last.has(s[right]) && last.get(s[right]) >= left) {
      left = last.get(s[right]) + 1;
    }
    last.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    ],
  },
  {
    title: "Merge Intervals",
    category: "dsa",
    difficulty: "medium",
    topics: ["arrays", "sorting", "intervals"],
    source: "leetcode",
    url: "https://leetcode.com/problems/merge-intervals/",
    tags: ["important"],
    companyTags: ["Google", "Meta", "Uber"],
    solutions: [
      `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const out = [intervals[0]];
  for (const [start, end] of intervals.slice(1)) {
    const last = out[out.length - 1];
    if (start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}`,
    ],
  },
  {
    title: "Valid Parentheses",
    category: "dsa",
    difficulty: "easy",
    topics: ["stack", "strings"],
    source: "leetcode",
    url: "https://leetcode.com/problems/valid-parentheses/",
    companyTags: ["Amazon", "Atlassian"],
    solutions: [
      `function isValid(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,
    ],
  },
  {
    title: "Number of Islands",
    category: "dsa",
    difficulty: "medium",
    topics: ["graphs", "dfs", "matrix"],
    source: "leetcode",
    url: "https://leetcode.com/problems/number-of-islands/",
    tags: ["top-interview"],
    companyTags: ["Amazon", "Google", "Microsoft"],
    solutions: [
      `function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const sink = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== "1") return;
    grid[r][c] = "0";
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
  };
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === "1") {
        count++;
        sink(r, c);
      }
    }
  }
  return count;
}`,
      `// BFS version, avoids deep recursion on large grids
function numIslands(grid) {
  let count = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] !== "1") continue;
      count++;
      grid[r][c] = "0";
      const queue = [[r, c]];
      while (queue.length) {
        const [cr, cc] = queue.shift();
        for (const [dr, dc] of dirs) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (grid[nr]?.[nc] === "1") {
            grid[nr][nc] = "0";
            queue.push([nr, nc]);
          }
        }
      }
    }
  }
  return count;
}`,
    ],
  },
  {
    title: "LRU Cache",
    category: "dsa",
    difficulty: "medium",
    topics: ["design", "hash map", "linked list"],
    source: "leetcode",
    url: "https://leetcode.com/problems/lru-cache/",
    tags: ["asked-in-interview", "important"],
    companyTags: ["Amazon", "Microsoft", "Swiggy"],
    starred: true,
    notes: "A Map keeps insertion order, so delete + re-set moves a key to the most-recent end. The first key is always the least recently used.",
    solutions: [
      `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
  }

  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }

  put(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      this.map.delete(this.map.keys().next().value);
    }
  }
}`,
    ],
  },
  {
    title: "Binary Tree Level Order Traversal",
    category: "dsa",
    difficulty: "medium",
    topics: ["trees", "bfs"],
    source: "leetcode",
    url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    companyTags: ["Meta", "LinkedIn"],
    solutions: [
      `function levelOrder(root) {
  if (!root) return [];
  const levels = [];
  let queue = [root];
  while (queue.length) {
    levels.push(queue.map((n) => n.val));
    queue = queue.flatMap((n) => [n.left, n.right].filter(Boolean));
  }
  return levels;
}`,
    ],
  },
  {
    title: "Top K Frequent Elements",
    category: "dsa",
    difficulty: "medium",
    topics: ["heap", "hash map", "bucket sort"],
    source: "leetcode",
    url: "https://leetcode.com/problems/top-k-frequent-elements/",
    companyTags: ["Amazon", "Flipkart"],
    notes: "Bucket sort by frequency gives O(n) instead of O(n log k) with a heap.",
    solutions: [
      `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [n, f] of freq) buckets[f].push(n);
  const out = [];
  for (let f = buckets.length - 1; f > 0 && out.length < k; f--) out.push(...buckets[f]);
  return out.slice(0, k);
}`,
    ],
  },
  {
    title: "Coin Change",
    category: "dsa",
    difficulty: "medium",
    topics: ["dynamic programming"],
    source: "leetcode",
    url: "https://leetcode.com/problems/coin-change/",
    tags: ["tricky", "revisit"],
    companyTags: ["Amazon", "Google"],
    solutions: [
      `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) dp[a] = Math.min(dp[a], dp[a - coin] + 1);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    ],
  },
  {
    title: "Trapping Rain Water",
    category: "dsa",
    difficulty: "hard",
    topics: ["two pointers", "arrays"],
    source: "leetcode",
    url: "https://leetcode.com/problems/trapping-rain-water/",
    tags: ["tricky", "top-interview"],
    companyTags: ["Google", "Amazon", "Uber"],
    starred: true,
    notes: "Move the pointer on the lower side: the water above it is bounded by its own running max, whatever lies between.",
    solutions: [
      `function trap(height) {
  let left = 0;
  let right = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;
  while (left < right) {
    if (height[left] < height[right]) {
      leftMax = Math.max(leftMax, height[left]);
      water += leftMax - height[left++];
    } else {
      rightMax = Math.max(rightMax, height[right]);
      water += rightMax - height[right--];
    }
  }
  return water;
}`,
    ],
  },
  {
    title: "Product of Array Except Self",
    category: "dsa",
    difficulty: "medium",
    topics: ["arrays", "prefix sum"],
    source: "leetcode",
    url: "https://leetcode.com/problems/product-of-array-except-self/",
    companyTags: ["Meta", "Microsoft"],
    solutions: [
      `function productExceptSelf(nums) {
  const out = new Array(nums.length).fill(1);
  let prefix = 1;
  for (let i = 0; i < nums.length; i++) {
    out[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] *= suffix;
    suffix *= nums[i];
  }
  return out;
}`,
    ],
  },
  {
    title: "Course Schedule",
    category: "dsa",
    difficulty: "medium",
    topics: ["graphs", "topological sort"],
    source: "leetcode",
    url: "https://leetcode.com/problems/course-schedule/",
    tags: ["important"],
    companyTags: ["Amazon", "Uber"],
    solutions: [
      `function canFinish(numCourses, prerequisites) {
  const indegree = new Array(numCourses).fill(0);
  const next = Array.from({ length: numCourses }, () => []);
  for (const [course, pre] of prerequisites) {
    next[pre].push(course);
    indegree[course]++;
  }
  const queue = [];
  indegree.forEach((d, i) => d === 0 && queue.push(i));
  let taken = 0;
  while (queue.length) {
    const c = queue.shift();
    taken++;
    for (const n of next[c]) if (--indegree[n] === 0) queue.push(n);
  }
  return taken === numCourses;
}`,
    ],
  },
  {
    title: "Search in Rotated Sorted Array",
    category: "dsa",
    difficulty: "medium",
    topics: ["binary search", "arrays"],
    source: "leetcode",
    url: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    companyTags: ["LinkedIn", "Microsoft"],
    solutions: [
      `function search(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    ],
  },
  {
    title: "Merge K Sorted Lists",
    category: "dsa",
    difficulty: "hard",
    topics: ["linked list", "divide and conquer"],
    source: "leetcode",
    url: "https://leetcode.com/problems/merge-k-sorted-lists/",
    companyTags: ["Amazon", "Meta"],
    solutions: [
      `function mergeTwo(a, b) {
  const dummy = { next: null };
  let tail = dummy;
  while (a && b) {
    if (a.val < b.val) [tail.next, a] = [a, a.next];
    else [tail.next, b] = [b, b.next];
    tail = tail.next;
  }
  tail.next = a ?? b;
  return dummy.next;
}

function mergeKLists(lists) {
  if (!lists.length) return null;
  while (lists.length > 1) {
    const merged = [];
    for (let i = 0; i < lists.length; i += 2) merged.push(mergeTwo(lists[i], lists[i + 1] ?? null));
    lists = merged;
  }
  return lists[0];
}`,
    ],
  },
  {
    title: "Climbing Stairs",
    category: "dsa",
    difficulty: "easy",
    topics: ["dynamic programming"],
    source: "namastedsa",
    url: "https://leetcode.com/problems/climbing-stairs/",
    solutions: [
      `function climbStairs(n) {
  let [a, b] = [1, 1];
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}`,
    ],
  },
  {
    title: "Best Time to Buy and Sell Stock",
    category: "dsa",
    difficulty: "easy",
    topics: ["arrays", "greedy"],
    source: "namastedsa",
    url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    companyTags: ["Amazon", "Flipkart"],
    solutions: [
      `function maxProfit(prices) {
  let min = Infinity;
  let best = 0;
  for (const p of prices) {
    min = Math.min(min, p);
    best = Math.max(best, p - min);
  }
  return best;
}`,
    ],
  },
  {
    title: "Word Break",
    category: "dsa",
    difficulty: "medium",
    topics: ["dynamic programming", "strings"],
    source: "leetcode",
    url: "https://leetcode.com/problems/word-break/",
    tags: ["needs-review"],
    companyTags: ["Google", "Meta"],
    solutions: [
      `function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;
  for (let end = 1; end <= s.length; end++) {
    for (let start = 0; start < end; start++) {
      if (dp[start] && words.has(s.slice(start, end))) {
        dp[end] = true;
        break;
      }
    }
  }
  return dp[s.length];
}`,
    ],
  },
  {
    title: "Kth Largest Element in an Array",
    category: "dsa",
    difficulty: "medium",
    topics: ["heap", "quickselect"],
    source: "geeksforgeeks",
    url: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
    companyTags: ["Meta", "Swiggy"],
    solutions: [
      `function findKthLargest(nums, k) {
  const target = nums.length - k;
  const select = (lo, hi) => {
    const pivot = nums[hi];
    let p = lo;
    for (let i = lo; i < hi; i++) {
      if (nums[i] <= pivot) {
        [nums[i], nums[p]] = [nums[p], nums[i]];
        p++;
      }
    }
    [nums[p], nums[hi]] = [nums[hi], nums[p]];
    if (p === target) return nums[p];
    return p < target ? select(p + 1, hi) : select(lo, p - 1);
  };
  return select(0, nums.length - 1);
}`,
    ],
  },
  {
    title: "Median of Two Sorted Arrays",
    category: "dsa",
    difficulty: "hard",
    topics: ["binary search", "arrays"],
    source: "leetcode",
    url: "https://leetcode.com/problems/median-of-two-sorted-arrays/",
    tags: ["tricky"],
    companyTags: ["Google"],
    solutions: [
      `function findMedianSortedArrays(a, b) {
  if (a.length > b.length) [a, b] = [b, a];
  const half = (a.length + b.length + 1) >> 1;
  let lo = 0;
  let hi = a.length;
  while (lo <= hi) {
    const i = (lo + hi) >> 1;
    const j = half - i;
    const aLeft = i ? a[i - 1] : -Infinity;
    const aRight = i < a.length ? a[i] : Infinity;
    const bLeft = j ? b[j - 1] : -Infinity;
    const bRight = j < b.length ? b[j] : Infinity;
    if (aLeft <= bRight && bLeft <= aRight) {
      const leftMax = Math.max(aLeft, bLeft);
      if ((a.length + b.length) % 2) return leftMax;
      return (leftMax + Math.min(aRight, bRight)) / 2;
    }
    if (aLeft > bRight) hi = i - 1;
    else lo = i + 1;
  }
  return 0;
}`,
    ],
  },
  {
    title: "Group Anagrams",
    category: "dsa",
    difficulty: "medium",
    topics: ["hash map", "strings"],
    source: "leetcode",
    url: "https://leetcode.com/problems/group-anagrams/",
    companyTags: ["Amazon", "Atlassian"],
    solutions: [
      `function groupAnagrams(strs) {
  const groups = new Map();
  for (const s of strs) {
    const key = [...s].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return [...groups.values()];
}`,
    ],
  },
  {
    title: "Flatten a Nested Array",
    category: "dsa",
    difficulty: "easy",
    topics: ["recursion", "arrays"],
    source: "greatfrontend",
    url: "https://www.greatfrontend.com/questions/javascript/flatten",
    tags: ["asked-in-interview"],
    companyTags: ["Atlassian"],
    solutions: [
      `function flatten(value) {
  return value.reduce(
    (acc, item) => (Array.isArray(item) ? acc.concat(flatten(item)) : acc.concat(item)),
    [],
  );
}`,
    ],
  },
  {
    title: "Autocomplete Search Box",
    category: "machine_coding",
    difficulty: "medium",
    topics: ["react", "debounce", "accessibility"],
    source: "greatfrontend",
    url: "https://www.greatfrontend.com/questions/user-interface/autocomplete",
    tags: ["asked-in-interview", "interview-ready"],
    companyTags: ["Flipkart", "Swiggy"],
    starred: true,
    notes: "Cancel stale requests with AbortController, and keep the active option in aria-activedescendant so screen readers follow arrow-key navigation.",
    solutions: [
      `import { useEffect, useState } from "react";

export function Autocomplete({ fetchSuggestions }) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (!query) return setItems([]);
    const controller = new AbortController();
    const id = setTimeout(async () => {
      try {
        setItems(await fetchSuggestions(query, controller.signal));
        setActive(-1);
      } catch {
        // aborted
      }
    }, 250);
    return () => {
      clearTimeout(id);
      controller.abort();
    };
  }, [query, fetchSuggestions]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") setActive((a) => Math.min(a + 1, items.length - 1));
    if (e.key === "ArrowUp") setActive((a) => Math.max(a - 1, 0));
    if (e.key === "Enter" && items[active]) setQuery(items[active]);
  };

  return (
    <div role="combobox" aria-expanded={items.length > 0}>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
        aria-activedescendant={active >= 0 ? \`option-\${active}\` : undefined}
      />
      <ul role="listbox">
        {items.map((item, i) => (
          <li key={item} id={\`option-\${i}\`} role="option" aria-selected={i === active}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}`,
    ],
  },
  {
    title: "Tic-Tac-Toe",
    category: "machine_coding",
    difficulty: "easy",
    topics: ["react", "state management"],
    source: "greatfrontend",
    url: "https://www.greatfrontend.com/questions/user-interface/tic-tac-toe",
    solutions: [
      `import { useState } from "react";

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const winnerOf = (board) =>
  LINES.map(([a, b, c]) => (board[a] && board[a] === board[b] && board[a] === board[c] ? board[a] : null))
    .find(Boolean) ?? null;

export function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const xTurn = board.filter(Boolean).length % 2 === 0;
  const winner = winnerOf(board);

  const play = (i) => {
    if (board[i] || winner) return;
    setBoard((b) => b.map((cell, j) => (j === i ? (xTurn ? "X" : "O") : cell)));
  };

  return (
    <div>
      <p>{winner ? \`\${winner} wins\` : \`Next: \${xTurn ? "X" : "O"}\`}</p>
      <div className="grid">
        {board.map((cell, i) => (
          <button key={i} onClick={() => play(i)}>{cell}</button>
        ))}
      </div>
      <button onClick={() => setBoard(Array(9).fill(null))}>Reset</button>
    </div>
  );
}`,
    ],
  },
  {
    title: "Infinite Scroll Feed",
    category: "machine_coding",
    difficulty: "medium",
    topics: ["react", "intersection observer", "pagination"],
    source: "minichallenges",
    tags: ["IntersectionObserver"],
    companyTags: ["Meta"],
    notes: "Observe a sentinel row at the end of the list instead of listening to scroll events.",
    solutions: [
      `import { useEffect, useRef } from "react";

export function useInfiniteScroll(onLoadMore, enabled) {
  const sentinel = useRef(null);

  useEffect(() => {
    if (!enabled || !sentinel.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && onLoadMore(),
      { rootMargin: "200px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [onLoadMore, enabled]);

  return sentinel;
}`,
    ],
  },
  {
    title: "Star Rating Widget",
    category: "machine_coding",
    difficulty: "easy",
    topics: ["react", "accessibility"],
    source: "fmc",
    solutions: [
      `export function StarRating({ value, onChange, max = 5 }) {
  return (
    <div role="radiogroup" aria-label="Rating">
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          role="radio"
          aria-checked={value === i + 1}
          aria-label={\`\${i + 1} star\${i ? "s" : ""}\`}
          onClick={() => onChange(i + 1)}
        >
          {i < value ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}`,
    ],
  },
  {
    title: "Kanban Board with Drag and Drop",
    category: "machine_coding",
    difficulty: "hard",
    topics: ["react", "drag and drop", "state management"],
    source: "other",
    tags: ["weak-area"],
    companyTags: ["Atlassian"],
    solutions: [
      `import { useState } from "react";

export function Board({ initial }) {
  const [columns, setColumns] = useState(initial);
  const [dragging, setDragging] = useState(null);

  const drop = (toColumn) => {
    if (!dragging) return;
    setColumns((cols) => {
      const next = Object.fromEntries(
        Object.entries(cols).map(([name, cards]) => [name, cards.filter((c) => c.id !== dragging.id)]),
      );
      next[toColumn] = [...next[toColumn], dragging];
      return next;
    });
    setDragging(null);
  };

  return (
    <div className="board">
      {Object.entries(columns).map(([name, cards]) => (
        <section key={name} onDragOver={(e) => e.preventDefault()} onDrop={() => drop(name)}>
          <h3>{name}</h3>
          {cards.map((card) => (
            <article key={card.id} draggable onDragStart={() => setDragging(card)}>
              {card.title}
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}`,
    ],
  },
  {
    title: "Design a URL Shortener",
    category: "system_design",
    difficulty: "medium",
    topics: ["hashing", "caching", "databases"],
    source: "medium",
    tags: ["important"],
    companyTags: ["Amazon", "Uber"],
    solutions: [
      `## Requirements
- Shorten a long URL to a 7-character code, redirect in under 50 ms at p99
- ~100M new links a month, read-heavy (100:1)

## Design
1. **ID generation:** a range-based counter service hands each app server a block of IDs; encode them in base62. No collisions and no coordination per request.
2. **Storage:** key-value store (\`code → url, createdAt, ownerId\`), partitioned by code.
3. **Redirects:** CDN plus a Redis cache in front of the store. Hot links never reach the database.
4. **Analytics:** write click events to a queue (Kafka) and aggregate asynchronously so redirects stay fast.

## Trade-offs
- Hashing the URL makes deduplication free but needs collision handling; a counter is simpler.
- 301 redirects are cached by browsers (cheaper) but hide repeat clicks from analytics; 302 keeps them visible.`,
    ],
  },
  {
    title: "Design a News Feed",
    category: "system_design",
    difficulty: "hard",
    topics: ["fan-out", "caching", "ranking"],
    source: "other",
    tags: ["needs-review"],
    companyTags: ["Meta", "LinkedIn"],
    starred: true,
    solutions: [
      `## Key decision: fan-out on write vs. read
- **Write (push):** precompute each follower's feed when a post is created. Fast reads, expensive for celebrities.
- **Read (pull):** build the feed at request time. Cheap writes, slow reads.
- **Hybrid:** push for normal accounts, pull for accounts above ~10k followers, then merge at read time.

## Components
- Post service → post store, plus an event on the queue
- Fan-out workers append post IDs to per-user feed lists in Redis (capped at ~500)
- Feed service reads IDs, hydrates posts from cache, then applies ranking
- Ranking: recency × affinity × engagement, with a lightweight model served online`,
    ],
  },
  {
    title: "Design a Rate Limiter",
    category: "system_design",
    difficulty: "medium",
    topics: ["algorithms", "redis", "distributed systems"],
    source: "linkedin",
    companyTags: ["Stripe", "Google"],
    solutions: [
      `## Algorithms
| Algorithm | Pros | Cons |
| --- | --- | --- |
| Token bucket | Allows bursts, O(1) memory | Two values per key |
| Sliding window log | Exact | Memory grows with traffic |
| Sliding window counter | Close to exact, cheap | Approximate at window edges |

## Distributed setup
- Keep counters in Redis and update them atomically with a Lua script (\`INCR\` + \`EXPIRE\`)
- Rate-limit at the API gateway, keyed by API key or user ID
- Return \`429\` with \`Retry-After\` and \`X-RateLimit-Remaining\` headers
- Fail open if Redis is unreachable, so the limiter never takes the API down`,
    ],
  },
  {
    title: "Design a Frontend Design System",
    category: "system_design",
    difficulty: "medium",
    topics: ["frontend architecture", "component libraries"],
    source: "greatfrontend",
    tags: ["interview-ready"],
    companyTags: ["Atlassian"],
    solutions: [
      `## Layers
1. **Tokens:** colour, spacing, type and radius as CSS variables, generated from one JSON source
2. **Primitives:** unstyled, accessible building blocks (focus management, ARIA)
3. **Components:** styled with tokens, documented in Storybook
4. **Patterns:** forms, tables and empty states composed from components

## Concerns
- Versioning: semver, codemods for breaking changes
- Theming: swap token sets (light, dark, brand) without touching components
- Adoption: lint rules that flag hard-coded colours; usage analytics per component`,
    ],
  },
  {
    title: "Design a Chat Application",
    category: "system_design",
    difficulty: "hard",
    topics: ["websockets", "messaging", "databases"],
    source: "other",
    companyTags: ["Microsoft", "Swiggy"],
    solutions: [
      `## Real-time delivery
- Clients hold a WebSocket to a gateway; a presence service maps user → gateway node
- Messages are written to a log (Cassandra, partitioned by conversation) **before** they are delivered
- Offline users get a push notification and sync on reconnect using a per-conversation cursor

## Ordering and delivery guarantees
- Per-conversation sequence numbers assigned at write time
- Client-generated IDs make retries idempotent
- Delivery and read receipts are separate, smaller events`,
    ],
  },
  {
    title: "Explain the JavaScript Event Loop",
    category: "language_framework",
    difficulty: "medium",
    topics: ["javascript", "async"],
    source: "greatfrontend",
    tags: ["top-interview"],
    companyTags: ["Flipkart", "Atlassian"],
    notes: "Microtasks (promises, queueMicrotask) drain completely after each macrotask, before the browser renders.",
    solutions: [
      `console.log("1: sync");

setTimeout(() => console.log("5: macrotask"), 0);

Promise.resolve()
  .then(() => console.log("3: microtask"))
  .then(() => console.log("4: chained microtask"));

queueMicrotask(() => console.log("3b: microtask"));

console.log("2: sync");

// Output order: 1, 2, 3, 3b, 4, 5`,
    ],
  },
  {
    title: "Implement Promise.all",
    category: "language_framework",
    difficulty: "medium",
    topics: ["javascript", "promises"],
    source: "greatfrontend",
    url: "https://www.greatfrontend.com/questions/javascript/promise-all",
    tags: ["asked-in-interview"],
    companyTags: ["Uber"],
    starred: true,
    solutions: [
      `function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const items = [...iterable];
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);
    items.forEach((item, i) => {
      Promise.resolve(item).then((value) => {
        results[i] = value;
        if (--remaining === 0) resolve(results);
      }, reject);
    });
  });
}`,
    ],
  },
  {
    title: "Implement debounce",
    category: "language_framework",
    difficulty: "easy",
    topics: ["javascript", "closures", "timers"],
    source: "greatfrontend",
    url: "https://www.greatfrontend.com/questions/javascript/debounce",
    tags: ["top-interview"],
    companyTags: ["Flipkart", "Swiggy"],
    solutions: [
      `function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}`,
    ],
  },
  {
    title: "useEffect vs useLayoutEffect",
    category: "language_framework",
    difficulty: "medium",
    topics: ["react", "hooks", "rendering"],
    source: "medium",
    tags: ["useEffect"],
    notes: "useLayoutEffect runs synchronously after DOM mutations but before paint, so measure-then-reposition logic doesn't flicker.",
    solutions: [
      `import { useLayoutEffect, useRef, useState } from "react";

// Measure before paint so the tooltip never renders in the wrong spot
export function Tooltip({ anchorRect, children }) {
  const ref = useRef(null);
  const [top, setTop] = useState(0);

  useLayoutEffect(() => {
    const height = ref.current.getBoundingClientRect().height;
    setTop(anchorRect.top - height - 8);
  }, [anchorRect]);

  return (
    <div ref={ref} style={{ position: "fixed", top, left: anchorRect.left }}>
      {children}
    </div>
  );
}`,
    ],
  },
  {
    title: "Build a useFetch Hook",
    category: "language_framework",
    difficulty: "medium",
    topics: ["react", "hooks", "data fetching"],
    source: "other",
    tags: ["useState", "useEffect"],
    solutions: [
      `import { useEffect, useState } from "react";

export function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true }));
    fetch(url, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))))
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ data: null, error, loading: false });
      });
    return () => controller.abort();
  }, [url]);

  return state;
}`,
    ],
  },
  {
    title: "TypeScript Generics: typed groupBy",
    category: "language_framework",
    difficulty: "medium",
    topics: ["typescript", "generics"],
    source: "other",
    solutions: [
      `function groupBy<T, K extends PropertyKey>(items: T[], key: (item: T) => K): Record<K, T[]> {
  return items.reduce(
    (acc, item) => {
      (acc[key(item)] ??= []).push(item);
      return acc;
    },
    {} as Record<K, T[]>,
  );
}

const byLength = groupBy(["a", "bb", "cc"], (s) => s.length);
//    ^? Record<number, string[]>`,
    ],
  },
  {
    title: "Deep Clone an Object",
    category: "language_framework",
    difficulty: "medium",
    topics: ["javascript", "recursion"],
    source: "greatfrontend",
    url: "https://www.greatfrontend.com/questions/javascript/deep-clone",
    companyTags: ["Atlassian"],
    solutions: [
      `function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value);
  if (value instanceof Map) return new Map([...value].map(([k, v]) => [k, deepClone(v, seen)]));
  if (value instanceof Set) return new Set([...value].map((v) => deepClone(v, seen)));

  const copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Reflect.ownKeys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}`,
    ],
  },
  {
    title: "What happens when you type a URL into the browser?",
    category: "theory",
    difficulty: "medium",
    topics: ["networking", "browsers"],
    source: "other",
    tags: ["top-interview"],
    companyTags: ["Google", "Microsoft"],
    solutions: [
      `1. **DNS:** browser cache → OS cache → resolver → root → TLD → authoritative server
2. **TCP + TLS:** three-way handshake, then the TLS 1.3 handshake (one round trip)
3. **HTTP request:** the server (via CDN or load balancer) returns HTML
4. **Parsing:** HTML → DOM, CSS → CSSOM; \`<script>\` blocks parsing unless it is \`defer\` or \`async\`
5. **Render:** render tree → layout → paint → composite
6. **Subresources** stream in, and JavaScript hydrates the page`,
    ],
  },
  {
    title: "Processes vs Threads",
    category: "theory",
    difficulty: "easy",
    topics: ["operating systems", "concurrency"],
    source: "geeksforgeeks",
    solutions: [
      `- A **process** has its own address space, file handles and security context. It is isolated and expensive to create or switch.
- A **thread** shares its process's memory. It is cheap to create, but needs synchronisation (mutexes, atomics).
- A crash in one process doesn't take down another, which is why browsers run one process per site.`,
    ],
  },
  {
    title: "CAP Theorem",
    category: "theory",
    difficulty: "medium",
    topics: ["distributed systems", "databases"],
    source: "medium",
    tags: ["important"],
    companyTags: ["Amazon"],
    solutions: [
      `During a **network partition** a distributed store must choose:
- **Consistency:** reject or stall requests that can't see the latest write (e.g. HBase, Spanner)
- **Availability:** answer with possibly stale data (e.g. Cassandra, DynamoDB by default)

Without a partition you can have both, so the useful framing is **PACELC**: even without a partition, you trade latency against consistency.`,
    ],
  },
  {
    title: "How does HTTPS keep data secure?",
    category: "theory",
    difficulty: "medium",
    topics: ["networking", "security"],
    source: "other",
    companyTags: ["Stripe"],
    solutions: [
      `- The **certificate** proves the server's identity: it is signed by a CA the browser trusts
- **Key exchange** (ECDHE) agrees a shared secret without ever sending it, which gives forward secrecy
- **Symmetric encryption** (AES-GCM or ChaCha20) protects the data, and authenticated encryption detects tampering`,
    ],
  },
  {
    title: "SQL vs NoSQL: when to use which",
    category: "theory",
    difficulty: "easy",
    topics: ["databases"],
    source: "linkedin",
    tags: ["interview-ready"],
    solutions: [
      `| | SQL | NoSQL |
| --- | --- | --- |
| Schema | Fixed, enforced | Flexible |
| Joins and transactions | Strong | Limited or per-document |
| Scaling | Vertical, plus read replicas | Horizontal by design |
| Fits | Relational data, invariants | High write volume, simple access patterns |`,
    ],
  },
  {
    title: "Critical Rendering Path",
    category: "theory",
    difficulty: "medium",
    topics: ["browsers", "performance"],
    source: "greatfrontend",
    companyTags: ["Google", "Flipkart"],
    notes: "Inline critical CSS, defer non-critical JS, and preload the LCP image.",
    solutions: [
      `The steps the browser takes from bytes to pixels: **DOM → CSSOM → render tree → layout → paint → composite**.

Optimising it:
- Render-blocking CSS: inline what's needed above the fold, load the rest asynchronously
- Parser-blocking JS: use \`defer\` or \`type="module"\`
- Fewer critical bytes: compression, code splitting, \`preload\` for the LCP resource`,
    ],
  },
];

// ---- Backlog (pending) questions ----

export const BACKLOG: SeedQuestion[] = [
  {
    title: "Serialize and Deserialize Binary Tree",
    category: "dsa",
    difficulty: "hard",
    topics: ["trees", "bfs", "design"],
    source: "leetcode",
    url: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/",
    companyTags: ["Meta", "Google"],
    starred: true,
  },
  {
    title: "Longest Increasing Subsequence",
    category: "dsa",
    difficulty: "medium",
    topics: ["dynamic programming", "binary search"],
    source: "leetcode",
    url: "https://leetcode.com/problems/longest-increasing-subsequence/",
    tags: ["weak-area"],
    companyTags: ["Microsoft"],
  },
  {
    title: "Word Ladder",
    category: "dsa",
    difficulty: "hard",
    topics: ["graphs", "bfs"],
    source: "leetcode",
    url: "https://leetcode.com/problems/word-ladder/",
    companyTags: ["Amazon"],
  },
  {
    title: "Minimum Window Substring",
    category: "dsa",
    difficulty: "hard",
    topics: ["sliding window", "strings"],
    source: "leetcode",
    url: "https://leetcode.com/problems/minimum-window-substring/",
    tags: ["top-interview"],
    companyTags: ["Uber", "LinkedIn"],
  },
  {
    title: "Rotting Oranges",
    category: "dsa",
    difficulty: "medium",
    topics: ["bfs", "matrix"],
    source: "namastedsa",
    url: "https://leetcode.com/problems/rotting-oranges/",
  },
  {
    title: "Data Table with Sorting and Pagination",
    category: "machine_coding",
    difficulty: "medium",
    topics: ["react", "tables"],
    source: "greatfrontend",
    url: "https://www.greatfrontend.com/questions/user-interface/data-table",
    companyTags: ["Atlassian"],
  },
  {
    title: "Nested Comments Thread",
    category: "machine_coding",
    difficulty: "medium",
    topics: ["react", "recursion"],
    source: "minichallenges",
    url: "https://www.minichallenges.com/",
    tags: ["follow-up"],
  },
  {
    title: "Design a Distributed Job Scheduler",
    category: "system_design",
    difficulty: "hard",
    topics: ["queues", "distributed systems"],
    source: "medium",
    url: "https://medium.com/",
    companyTags: ["Uber"],
  },
  {
    title: "Design Google Docs Collaborative Editing",
    category: "system_design",
    difficulty: "hard",
    topics: ["crdt", "websockets"],
    source: "other",
    url: "https://en.wikipedia.org/wiki/Conflict-free_replicated_data_type",
    companyTags: ["Google"],
    starred: true,
  },
  {
    title: "React Server Components: how they work",
    category: "language_framework",
    difficulty: "medium",
    topics: ["react", "rendering"],
    source: "other",
    url: "https://react.dev/reference/rsc/server-components",
  },
  {
    title: "Implement a Pub/Sub EventEmitter",
    category: "language_framework",
    difficulty: "medium",
    topics: ["javascript", "design patterns"],
    source: "greatfrontend",
    url: "https://www.greatfrontend.com/questions/javascript/event-emitter",
    companyTags: ["Flipkart"],
  },
  {
    title: "Consistent Hashing",
    category: "theory",
    difficulty: "medium",
    topics: ["distributed systems", "hashing"],
    source: "geeksforgeeks",
    url: "https://www.geeksforgeeks.org/system-design/consistent-hashing/",
  },
];

// ---- Applications and interviews (fictional companies) ----

export interface SeedApplication {
  key: string;
  company: string;
  role: string;
  status: string;
}

export interface SeedInterview {
  app: string;
  round: number;
  type: InterviewType;
  status: InterviewStatus;
  outcome?: InterviewOutcome;
  /** Days from today; negative is in the past. */
  inDays: number;
  hour: number;
  durationMins: number;
  interviewers?: string[];
  location?: string;
  notes?: string;
  outcomeNotes?: string;
  /** Index (in this list) of the interview this one was rescheduled to. */
  rescheduledTo?: number;
}

export const APPLICATIONS: SeedApplication[] = [
  { key: "northwind", company: "Northwind Labs", role: "Senior Frontend Engineer", status: "interviewing" },
  { key: "lumen", company: "Lumen Pay", role: "Frontend Engineer II", status: "interviewing" },
  { key: "orbit", company: "Orbit Health", role: "Software Engineer, Web", status: "offer" },
  { key: "acme", company: "Acme Cloud", role: "UI Engineer", status: "rejected" },
  { key: "pixel", company: "Pixel Forge", role: "Senior Software Engineer", status: "interviewing" },
  { key: "halcyon", company: "Halcyon Games", role: "Full Stack Engineer", status: "interviewing" },
  { key: "quanta", company: "Quanta Retail", role: "Frontend Developer", status: "ghosted" },
];

export const INTERVIEWS: SeedInterview[] = [
  {
    app: "northwind",
    round: 1,
    type: "recruiter_screen",
    status: "completed",
    outcome: "advanced",
    inDays: -21,
    hour: 11,
    durationMins: 30,
    interviewers: ["Priya (Recruiter)"],
    location: "Phone",
    outcomeNotes: "Moving to the technical round. Team is building a new design system.",
  },
  {
    app: "northwind",
    round: 2,
    type: "technical",
    status: "completed",
    outcome: "advanced",
    inDays: -12,
    hour: 15,
    durationMins: 60,
    interviewers: ["Daniel Kim", "Ana Souza"],
    location: "Google Meet",
    notes: "Live coding in CodeSandbox. Expect React plus a DSA warm-up.",
    outcomeNotes: "Built an autocomplete component and solved Merge Intervals. Positive feedback on accessibility.",
  },
  {
    app: "northwind",
    round: 3,
    type: "system_design",
    status: "scheduled",
    inDays: 2,
    hour: 16,
    durationMins: 60,
    interviewers: ["Marcus Lee (Staff Engineer)"],
    location: "Google Meet",
    notes: "Frontend system design. Review the design system and news feed notes.",
  },
  {
    app: "lumen",
    round: 1,
    type: "phone",
    status: "completed",
    outcome: "advanced",
    inDays: -16,
    hour: 10,
    durationMins: 45,
    interviewers: ["Grace Chen"],
    location: "Zoom",
  },
  {
    app: "lumen",
    round: 2,
    type: "technical",
    status: "completed",
    outcome: "awaiting",
    inDays: -3,
    hour: 14,
    durationMins: 90,
    interviewers: ["Omar Haddad", "Lena Fischer"],
    location: "Zoom",
    outcomeNotes: "Implemented Promise.all and debounce, then discussed the event loop. Felt good about it.",
  },
  {
    app: "orbit",
    round: 1,
    type: "recruiter_screen",
    status: "completed",
    outcome: "advanced",
    inDays: -30,
    hour: 12,
    durationMins: 30,
    location: "Phone",
  },
  {
    app: "orbit",
    round: 2,
    type: "technical",
    status: "completed",
    outcome: "advanced",
    inDays: -22,
    hour: 11,
    durationMins: 60,
    interviewers: ["Sam Patel"],
    location: "Microsoft Teams",
  },
  {
    app: "orbit",
    round: 3,
    type: "onsite",
    status: "completed",
    outcome: "offer",
    inDays: -9,
    hour: 10,
    durationMins: 240,
    interviewers: ["Panel of 4"],
    location: "Onsite, Bengaluru office",
    outcomeNotes: "Offer received. Decision due by the end of the month.",
  },
  {
    app: "acme",
    round: 1,
    type: "technical",
    status: "completed",
    outcome: "rejected",
    inDays: -25,
    hour: 17,
    durationMins: 60,
    interviewers: ["Chris Walker"],
    location: "Zoom",
    outcomeNotes: "Got stuck on Trapping Rain Water. Added it to the revision list and solved it later.",
  },
  {
    app: "pixel",
    round: 1,
    type: "recruiter_screen",
    status: "rescheduled",
    inDays: -6,
    hour: 13,
    durationMins: 30,
    location: "Phone",
    rescheduledTo: 10,
  },
  {
    app: "pixel",
    round: 1,
    type: "recruiter_screen",
    status: "scheduled",
    inDays: 5,
    hour: 13,
    durationMins: 30,
    location: "Phone",
    notes: "Recruiter asked to move it. Prepare salary expectations and notice period.",
  },
  {
    app: "halcyon",
    round: 1,
    type: "hiring_manager",
    status: "scheduled",
    inDays: 1,
    hour: 18,
    durationMins: 45,
    interviewers: ["Nadia Romero (Engineering Manager)"],
    location: "Google Meet",
    notes: "Talk through past projects and team fit. Have two project stories ready.",
  },
  {
    app: "halcyon",
    round: 2,
    type: "behavioral",
    status: "scheduled",
    inDays: 8,
    hour: 15,
    durationMins: 45,
    location: "Google Meet",
  },
  {
    app: "quanta",
    round: 1,
    type: "phone",
    status: "completed",
    outcome: "ghosted",
    inDays: -40,
    hour: 16,
    durationMins: 30,
    location: "Phone",
    outcomeNotes: "No response after two follow-ups.",
  },
];
