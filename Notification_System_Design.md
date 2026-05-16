# Stage 1

## Approach to Priority Sorting
To generate the Priority Inbox, the notifications are evaluated based on two parameters: **Category Weight** and **Recency**.

1.  **Weight Assignment**: A numerical priority score is mapped to the notification types to satisfy the `placement > result > event` constraint: 
    * **Placement**: 3 (Highest)
    * **Result**: 2
    * **Event**: 1 (Lowest)

2.  **Sorting Logic**: The dataset is sorted primarily by this assigned weight in descending order. In the event of a tie (e.g., two "Placement" notifications), a secondary sort evaluates the `Timestamp` field, prioritizing the more recent data.

3.  **Extraction**: Once sorted, the list is truncated to the top 10 items.

## Efficiently Maintaining the Top 10
As new notifications continually arrive, resorting the entire dataset every time is inefficient (`O(N log N)`).

**Optimal Solution: A Min-Heap (Priority Queue)**
To maintain the top 10 efficiently, we can use a **Min-Heap of fixed size k=10**.

* **Initialization**: Populate the heap with the first 10 notifications. The "minimum" element at the root of the heap will be the *lowest* priority notification among the current top 10.
* **Processing the Stream**: Whenever a new notification arrives:
    * Compare its priority score (Weight + Recency) against the root of the Min-Heap.
    * If the new notification has a *lower* priority than the root, it is discarded immediately.
    * If it has a *higher* priority, we extract (remove) the root and insert the new notification.
* **Complexity**: 
    * Checking the root: `O(1)`.
    * Inserting/Updating: `O(log k)`.
    * Since `k` is fixed at 10, the operation is strictly `O(log 10)`, which effectively provides **constant time performance `O(1)`** for every incoming notification.

This ensures the system remains scalable and responsive even under high load.
