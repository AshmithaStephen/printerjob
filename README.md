# PrintFlow - DSA C Program

https://arch-double-60226915.figma.site/

## Data structure
Queue implemented using a singly linked list.

## Scheduling rule
FIFO (First In, First Out): the first submitted print job is the first job processed.

## Features
- Submit a print job (enqueue)
- Display pending jobs
- Process the next job (dequeue)
- Cancel a pending job
- Search for a pending job by ID
- Store and display completed jobs using a linked list
- Display queue status

Printing is simulated in this console program; it does not send documents to a physical printer.

## Compile on Windows (MinGW GCC)

Open a terminal in this `dsa` folder and run:

```powershell
gcc -std=c11 -Wall -Wextra -pedantic printer.c -o printer.exe
```

## Run

```powershell
.\printer.exe
```

## Compile on macOS / Linux

```bash
gcc -std=c11 -Wall -Wextra -pedantic printer.c -o printer
./printer
```

## Time complexity

| Operation | Complexity |
|---|---:|
| Enqueue | O(1) |
| Dequeue | O(1) |
| Display queue | O(n) |
| Search job | O(n) |
| Cancel job | O(n) |
| Display history | O(n) |
| Queue status | O(1) |

## Notes
- The pending queue uses front and rear pointers.
- Completed jobs are retained in a separate linked list.
- Cancelling a job frees its allocated node.
- All dynamically allocated nodes are freed before the program exits.
- Data is held in memory and resets when the program exits. This is separate from any database used by the web application.
