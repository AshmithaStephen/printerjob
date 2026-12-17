/*
 * PrintFlow - Printer Job Scheduling System
 * DSA: Queue using a Singly Linked List (FIFO)
 *
 * Compile (Windows / MinGW):
 *     gcc printer.c -o printer.exe
 *
 * Run:
 *     .\printer.exe
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <errno.h>

#define NAME_LENGTH 80
#define DOC_LENGTH 100
#define INPUT_LENGTH 128

typedef struct {
    int job_id;
    char user_name[NAME_LENGTH];
    char document_name[DOC_LENGTH];
    int pages;
} PrintJob;

typedef struct Node {
    PrintJob job;
    struct Node *next;
} Node;

typedef struct {
    Node *front;
    Node *rear;
    int size;
} Queue;

/* Completed jobs are kept in a separate linked list. */
typedef struct {
    Node *head;
    Node *tail;
    int size;
} JobHistory;

static int next_job_id = 1;

/* Read a complete line safely, removing the trailing newline. */
static void read_line(const char *prompt, char *buffer, size_t size) {
    int ch;

    printf("%s", prompt);

    if (fgets(buffer, (int)size, stdin) == NULL) {
        buffer[0] = '\0';
        return;
    }

    buffer[strcspn(buffer, "\n")] = '\0';

    /* Discard extra characters if the input was longer than the buffer. */
    if (strchr(buffer, '\n') == NULL) {
        while ((ch = getchar()) != '\n' && ch != EOF) {
            /* discard */
        }
    }
}

/* Read an integer and reject invalid input. */
static int read_integer(const char *prompt, int *value) {
    char buffer[INPUT_LENGTH];
    char *end;
    long parsed;

    read_line(prompt, buffer, sizeof(buffer));

    errno = 0;
    parsed = strtol(buffer, &end, 10);

    while (*end == ' ' || *end == '\t') {
        end++;
    }

    if (buffer[0] == '\0' || *end != '\0' || errno == ERANGE ||
        parsed < -2147483647L - 1 || parsed > 2147483647L) {
        printf("Invalid input. Please enter a whole number.\n");
        return 0;
    }

    *value = (int)parsed;
    return 1;
}

static void initialize_queue(Queue *queue) {
    queue->front = NULL;
    queue->rear = NULL;
    queue->size = 0;
}

static void initialize_history(JobHistory *history) {
    history->head = NULL;
    history->tail = NULL;
    history->size = 0;
}

/* ENQUEUE: insert a new job at the rear of the queue. O(1) */
static void enqueue(Queue *queue, PrintJob job) {
    Node *new_node = (Node *)malloc(sizeof(Node));

    if (new_node == NULL) {
        printf("Memory allocation failed. Job was not added.\n");
        return;
    }

    new_node->job = job;
    new_node->next = NULL;

    if (queue->rear == NULL) {
        /* Queue is empty: new node becomes both front and rear. */
        queue->front = new_node;
        queue->rear = new_node;
    } else {
        queue->rear->next = new_node;
        queue->rear = new_node;
    }

    queue->size++;
    printf("\nJob #%d added successfully to the print queue.\n", job.job_id);
}

/* Add a job using the enqueue operation. */
static void add_print_job(Queue *queue) {
    PrintJob job;
    int pages;

    printf("\n========== SUBMIT PRINT JOB ==========\n");

    read_line("Enter user name: ", job.user_name, sizeof(job.user_name));
    if (job.user_name[0] == '\0') {
        printf("User name cannot be empty.\n");
        return;
    }

    read_line("Enter document name: ", job.document_name,
              sizeof(job.document_name));
    if (job.document_name[0] == '\0') {
        printf("Document name cannot be empty.\n");
        return;
    }

    if (!read_integer("Enter number of pages: ", &pages)) {
        return;
    }

    if (pages <= 0) {
        printf("Number of pages must be greater than zero.\n");
        return;
    }

    job.job_id = next_job_id++;
    job.pages = pages;

    enqueue(queue, job);
}

/* Append a processed job to the completed-job history. O(1) */
static void add_to_history(JobHistory *history, Node *job_node) {
    job_node->next = NULL;

    if (history->tail == NULL) {
        history->head = job_node;
        history->tail = job_node;
    } else {
        history->tail->next = job_node;
        history->tail = job_node;
    }

    history->size++;
}

/* DEQUEUE: remove the job at the front. O(1) */
static void process_next_job(Queue *queue, JobHistory *history) {
    Node *processed_node;

    if (queue->front == NULL) {
        printf("\nThe print queue is empty. No job to process.\n");
        return;
    }

    processed_node = queue->front;
    queue->front = queue->front->next;

    if (queue->front == NULL) {
        /* The queue became empty, so rear must also be NULL. */
        queue->rear = NULL;
    }

    queue->size--;

    printf("\n========== PRINTING JOB ==========\n");
    printf("Job ID       : %d\n", processed_node->job.job_id);
    printf("User         : %s\n", processed_node->job.user_name);
    printf("Document     : %s\n", processed_node->job.document_name);
    printf("Pages        : %d\n", processed_node->job.pages);
    printf("Status       : Completed (simulated)\n");

    add_to_history(history, processed_node);
    printf("Job moved to completed history.\n");
}

/* Display all jobs from front to rear. O(n) */
static void display_queue(const Queue *queue) {
    const Node *current;
    int position = 1;

    printf("\n========== PENDING PRINT QUEUE ==========\n");

    if (queue->front == NULL) {
        printf("The queue is empty.\n");
        return;
    }

    printf("%-10s %-10s %-20s %-25s %-8s\n",
           "Position", "Job ID", "User", "Document", "Pages");
    printf("--------------------------------------------------------------------------\n");

    current = queue->front;
    while (current != NULL) {
        printf("%-10d %-10d %-20.20s %-25.25s %-8d\n",
               position,
               current->job.job_id,
               current->job.user_name,
               current->job.document_name,
               current->job.pages);
        current = current->next;
        position++;
    }

    printf("\nTotal pending jobs: %d\n", queue->size);
}

/* Search for a pending job by its ID. O(n) */
static void search_job(const Queue *queue) {
    int id;
    const Node *current;

    if (queue->front == NULL) {
        printf("\nThe queue is empty. Nothing to search.\n");
        return;
    }

    if (!read_integer("\nEnter Job ID to search: ", &id)) {
        return;
    }

    current = queue->front;
    while (current != NULL) {
        if (current->job.job_id == id) {
            printf("\nJob found in the pending queue.\n");
            printf("Job ID   : %d\n", current->job.job_id);
            printf("User     : %s\n", current->job.user_name);
            printf("Document : %s\n", current->job.document_name);
            printf("Pages    : %d\n", current->job.pages);
            return;
        }
        current = current->next;
    }

    printf("Pending job with ID %d was not found.\n", id);
}

/* Cancel a selected pending job. O(n) */
static void cancel_job(Queue *queue) {
    int id;
    Node *current;
    Node *previous = NULL;

    if (queue->front == NULL) {
        printf("\nThe queue is empty. No job to cancel.\n");
        return;
    }

    if (!read_integer("\nEnter Job ID to cancel: ", &id)) {
        return;
    }

    current = queue->front;

    while (current != NULL && current->job.job_id != id) {
        previous = current;
        current = current->next;
    }

    if (current == NULL) {
        printf("Pending job with ID %d was not found.\n", id);
        return;
    }

    if (previous == NULL) {
        /* The front node is being removed. */
        queue->front = current->next;
    } else {
        previous->next = current->next;
    }

    if (current == queue->rear) {
        queue->rear = previous;
    }

    queue->size--;

    printf("Job #%d (%s) has been cancelled.\n",
           current->job.job_id, current->job.document_name);

    free(current);
}

/* Display completed jobs. O(n) */
static void display_history(const JobHistory *history) {
    const Node *current;
    int number = 1;

    printf("\n========== COMPLETED JOB HISTORY ==========\n");

    if (history->head == NULL) {
        printf("No completed jobs yet.\n");
        return;
    }

    printf("%-8s %-10s %-20s %-25s %-8s\n",
           "No.", "Job ID", "User", "Document", "Pages");
    printf("--------------------------------------------------------------------------\n");

    current = history->head;
    while (current != NULL) {
        printf("%-8d %-10d %-20.20s %-25.25s %-8d\n",
               number,
               current->job.job_id,
               current->job.user_name,
               current->job.document_name,
               current->job.pages);
        current = current->next;
        number++;
    }

    printf("\nTotal completed jobs: %d\n", history->size);
}

/* Display queue status. O(1) */
static void display_queue_status(const Queue *queue) {
    printf("\n========== QUEUE STATUS ==========\n");
    printf("Pending jobs : %d\n", queue->size);

    if (queue->front == NULL) {
        printf("Front        : None\n");
        printf("Rear         : None\n");
    } else {
        printf("Front Job ID : %d\n", queue->front->job.job_id);
        printf("Rear Job ID  : %d\n", queue->rear->job.job_id);
    }
}

/* Release all dynamically allocated nodes before exiting. */
static void free_queue(Queue *queue) {
    Node *current = queue->front;

    while (current != NULL) {
        Node *next_node = current->next;
        free(current);
        current = next_node;
    }

    queue->front = NULL;
    queue->rear = NULL;
    queue->size = 0;
}

static void free_history(JobHistory *history) {
    Node *current = history->head;

    while (current != NULL) {
        Node *next_node = current->next;
        free(current);
        current = next_node;
    }

    history->head = NULL;
    history->tail = NULL;
    history->size = 0;
}

int main(void) {
    Queue print_queue;
    JobHistory completed_history;
    int choice;

    initialize_queue(&print_queue);
    initialize_history(&completed_history);

    printf("====================================================\n");
    printf("          PRINTFLOW - PRINTER JOB SCHEDULER\n");
    printf("             Queue Data Structure (FIFO)\n");
    printf("====================================================\n");

    do {
        printf("\n---------------- MAIN MENU ----------------\n");
        printf("1. Submit a new print job (ENQUEUE)\n");
        printf("2. Display pending print queue\n");
        printf("3. Process next print job (DEQUEUE)\n");
        printf("4. Cancel a pending print job\n");
        printf("5. Search for a pending job\n");
        printf("6. Display completed job history\n");
        printf("7. Display queue status\n");
        printf("8. Exit\n");
        printf("--------------------------------------------\n");

        if (!read_integer("Enter your choice: ", &choice)) {
            continue;
        }

        switch (choice) {
            case 1:
                add_print_job(&print_queue);
                break;
            case 2:
                display_queue(&print_queue);
                break;
            case 3:
                process_next_job(&print_queue, &completed_history);
                break;
            case 4:
                cancel_job(&print_queue);
                break;
            case 5:
                search_job(&print_queue);
                break;
            case 6:
                display_history(&completed_history);
                break;
            case 7:
                display_queue_status(&print_queue);
                break;
            case 8:
                printf("\nThank you for using PrintFlow!\n");
                break;
            default:
                printf("Invalid choice. Please select 1 to 8.\n");
        }

    } while (choice != 8);

    free_queue(&print_queue);
    free_history(&completed_history);

    return 0;
}
