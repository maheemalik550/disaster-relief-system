import fs from 'node:fs';
import path from 'node:path';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, PageBreak, ImageRun, Header, Footer,
  PageNumber, ShadingType
} from 'docx';

const project = path.resolve('.');
const border = { style: BorderStyle.SINGLE, size: 1, color: 'D8E1EC' };
const borders = { top: border, bottom: border, left: border, right: border };

const heading = (text, level = HeadingLevel.HEADING_1) => new Paragraph({ text, heading: level, spacing: { before: 260, after: 120 } });
const para = (text) => new Paragraph({ children: [new TextRun({ text, size: 22 })], spacing: { after: 120, line: 276 } });
const bullets = (items) => items.map((text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 70 } }));

function table(headers, rows, widths) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE }, borders,
    rows: [
      new TableRow({ children: headers.map((h, i) => new TableCell({ borders, width: { size: widths?.[i] || 20, type: WidthType.PERCENTAGE }, shading: { fill: '183153', type: ShadingType.CLEAR }, children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: 'FFFFFF', size: 20 })] })] })) }),
      ...rows.map((row) => new TableRow({ children: row.map((value, i) => new TableCell({ borders, width: { size: widths?.[i] || 20, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [new TextRun({ text: String(value), size: 20 })] })] })) }))
    ]
  });
}

function image(file, caption) {
  const full = path.join(project, file);
  if (!fs.existsSync(full)) return [para(`Screenshot unavailable: ${file}`)];
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 100, after: 80 }, children: [new ImageRun({ data: fs.readFileSync(full), transformation: { width: 620, height: 385 }, type: 'png' })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: caption, italics: true, color: '738096', size: 18 })], spacing: { after: 180 } })
  ];
}

const c = [];

c.push(
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 900, after: 180 }, children: [new TextRun({ text: 'SMIU UNIVERSITY', bold: true, size: 34, color: '183153' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: 'Department of Artificial Intelligence', bold: true, size: 26 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 180 }, children: [new TextRun({ text: 'ANALYSIS OF ALGORITHMS PROJECT', bold: true, size: 30 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: 'Smart Disaster Relief Resource Allocation System', bold: true, size: 28, color: '2D63D4' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 700, after: 80 }, children: [new TextRun({ text: 'Name: Laiba Mushtaq', bold: true, size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'ID: BAI-23F-062', bold: true, size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'Subject: Analysis of Algorithm', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'Instructor: Azeem Inam', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'Semester: 7A', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300 }, children: [new TextRun({ text: 'Revised University Submission Report', bold: true, size: 20, color: '738096' })] }),
  new PageBreak()
);

c.push(heading('Abstract'), para('This report presents the Smart Disaster Relief Resource Allocation System, an individual Analysis of Algorithms project. The application manages disaster relief requests, inventory, priority processing, resource allocation, request search, and allocation history. The selected algorithms are a Max Heap for priority queue operations, Merge Sort for descending priority-order experiments, and Binary Search for request-ID lookup. Hash indexing is demonstrated with a DJB2-style hash calculation and collision counter, but the project does not implement a complete hash table or collision-resolution structure. The application uses Node.js, Express, SQLite, HTML, CSS, and JavaScript. It was validated with 8 of 8 actual Node.js tests. Lecture 11 is the Merge Sort source, Lecture 14 is the Heap and Priority Queue source, and Lecture 15 is the Hashing source. Lecture 13 covers Binary Search Trees, but Binary Search is implemented over a sorted request-ID array rather than a BST.'));

c.push(heading('Table of Contents'), ...[
  '1. Introduction','2. Problem Statement','3. Project Objectives','4. Proposed Solution','5. System Requirements','6. System Architecture','7. Application Workflow','8. Algorithm Selection and Lecture Mapping','9. Algorithm Implementation','10. Theoretical Complexity Analysis','11. Experimental Performance Analysis','12. GUI Features and Screenshots','13. Database Design','14. Testing and Results','15. User Guide','16. Viva Questions and Answers','17. Conclusion','18. References'
].map((text) => new Paragraph({ text, spacing: { after: 60 } })), new PageBreak());

c.push(heading('1. Introduction'), para('During a disaster, affected areas submit requests for food, water, medicine, blankets, shelter kits, and other supplies. Available inventory is often limited, so requests must be organized according to urgency. This project demonstrates practical algorithmic processing inside a complete resource-management application.'), para('The application is a post-disaster coordination system. It does not predict disasters or model future events.'));

c.push(heading('2. Problem Statement'), para('Manual relief coordination makes it difficult to determine the highest-priority request, avoid duplicate request IDs, locate an existing record, prevent allocation beyond available stock, and maintain accurate allocation history. A reliable system must maintain persistent data and apply consistent allocation rules.'));

c.push(heading('3. Project Objectives'), ...bullets(['Manage relief requests and affected areas','Maintain food, water, medicine, blankets, and shelter inventory','Process urgent requests using a Max Heap','Sort request data using Merge Sort','Search request IDs using Binary Search','Prevent allocation beyond available inventory','Support complete and partial allocations','Maintain persistent allocation history','Measure actual algorithm execution time','Provide a professional responsive dashboard']));

c.push(heading('4. Proposed Solution'), para('The application combines an Express REST API, SQLite database, and single-page web interface. Request and inventory operations are exposed through API routes. The algorithm module is independent of the interface, allowing heap, sorting, search, and hash behavior to be tested directly.'));

c.push(heading('5. System Requirements'), heading('Software Requirements', HeadingLevel.HEADING_2), ...bullets(['Windows operating system','Node.js','npm package manager','Modern web browser','SQLite through better-sqlite3','Microsoft Word for report viewing']), heading('Technology Stack', HeadingLevel.HEADING_2), table(['Component','Technology','Purpose'], [
  ['Frontend','HTML, CSS, JavaScript','Dashboard, pages, forms and tables'],['Backend','Node.js, Express','API routes and validation'],['Database','SQLite','Persistent operational records'],['Algorithms','JavaScript modules','Heap, merge sort, binary search and hash-index calculation'],['Testing','Node.js test runner','Unit and HTTP API tests']
], [22,35,43]));

c.push(heading('6. System Architecture'), para('Presentation layer: HTML, CSS, and JavaScript provide navigation, forms, tables, cards, and charts.'), para('Application/API layer: Express routes validate input, control allocation, update inventory, and return JSON responses.'), para('Data layer: SQLite persists requests, inventory, and allocation records.'), para('Algorithm layer: src/algorithms.js contains the MaxHeap, mergeSort, binarySearch, and hashIndex implementations.'), table(['Module','Responsibility'], [
  ['public/','Dashboard interface, styles, and browser logic'],['src/algorithms.js','From-scratch algorithm implementations'],['src/server.js','Database initialization and REST API'],['tests/','Algorithm and API test coverage'],['report/','Final Word submission report'],['screenshots/','Actual application page captures']
], [28,72]));

c.push(heading('7. Application Workflow'), ...bullets(['An operator creates or updates a relief request','The request is stored with ID, area, location, resource, quantity, priority, status, and notes','Pending and partial requests are placed into a Max Heap','The heap extracts the highest-priority request','Available inventory is compared with the remaining requested quantity','Allocation uses allocated = min(available, remaining need)','Inventory and request records are updated','The request becomes Completed or Partial','The allocation is stored in allocation history','Binary Search searches an ID-sorted array','The algorithm page runs synthetic experiments']));

c.push(heading('8. Algorithm Selection and Lecture Mapping'), table(['Lecture','Topic','Project Use','Status'], [
  ['Lecture 10','Sorting I','Sorted-data context for search','No simple sorts implemented'],
  ['Lecture 11','Divide and Conquer','Merge Sort for descending priority sorting','Implemented'],
  ['Lecture 12','Advanced Sorts','Heap sort-related context','Heap Sort not implemented'],
  ['Lecture 13','Trees and BST','Search concept','Array Binary Search only; no BST'],
  ['Lecture 14','Heaps and Priority Queues','Max Heap for urgent request extraction','Implemented'],
  ['Lecture 15','Hashing','Hash-index calculation and collision counting','Only hash calculation/demo; no complete hash table']
], [16,26,34,24]), para('Lecture mapping was verified by extracting and reviewing all six PDF files from the uploaded lectures.zip archive.'));

c.push(heading('9. Algorithm Implementation'), heading('9.1 Max Heap', HeadingLevel.HEADING_2), para('The MaxHeap class stores request objects in an array. push adds an item at the end and calls bubbleUp. pop removes the root, moves the final item to the root, and calls bubbleDown. The compare method compares priority first. For equal priorities, an older timestamp has the greater heap key. This behavior is covered by a unit test.'), para('The heap is used by /api/priority and /api/process-next. It is not used by inventory or dashboard calculations.'), heading('9.2 Merge Sort', HeadingLevel.HEADING_2), para('mergeSort recursively divides the input array at the midpoint. Each half is sorted recursively and merge combines them in descending priority order. It is used by /api/analysis/run. It is not the ordering source for /api/priority; that endpoint uses the heap.'), heading('9.3 Binary Search', HeadingLevel.HEADING_2), para('binarySearch is iterative sorted-array search. It checks the middle ID and removes the left or right half according to lexicographic comparison. The search route retrieves all requests and sorts them by ID before calling Binary Search.'), heading('9.4 Hash Index', HeadingLevel.HEADING_2), para('hashIndex is a DJB2-style calculation. It processes each request-ID character and maps the resulting numeric value to a table size with modulo. The analysis endpoint counts duplicate slots using a Set, but it does not implement chaining, linear probing, quadratic probing, double hashing, or rehashing.'));

c.push(heading('10. Theoretical Complexity Analysis'), heading('10.1 Max Heap', HeadingLevel.HEADING_2), table(['Operation','Best','Average','Worst','Auxiliary Space'], [
  ['Push','O(log n)','O(log n)','O(log n)','O(1)'],['Pop','O(log n)','O(log n)','O(log n)','O(1)'],['Peek','O(1)','O(1)','O(1)','O(1)'],['Incremental build','O(n log n)','O(n log n)','O(n log n)','O(n) heap storage']
], [24,16,16,16,28]), para('Heapify moves one item along a path whose maximum length is the heap height. The heap array is O(n) total storage; bubble-up and bubble-down use constant auxiliary working space.'), heading('10.2 Merge Sort', HeadingLevel.HEADING_2), table(['Case','Time','Reason'], [['Best','O(n log n)','All levels divide and merge'],['Average','O(n log n)','Linear merge at every level'],['Worst','O(n log n)','Linear merge remains linear']], [22,24,54]), para('Recurrence: T(n) = 2T(n/2) + O(n), which gives O(n log n). The implementation creates left, right, and merged arrays, so auxiliary space is O(n).'), heading('10.3 Binary Search', HeadingLevel.HEADING_2), table(['Case','Time','Reason'], [['Best','O(1)','Middle item is the target'],['Average','O(log n)','About half is eliminated each step'],['Worst','O(log n)','Absent or final interval']], [22,24,54]), para('Binary Search is iterative and uses O(1) auxiliary space. Its result requires sorted input. In the API, sorting the request array costs O(n log n) preparation plus O(log n) search.'), heading('10.4 Hash Index', HeadingLevel.HEADING_2), para('For an ID of length k, the hash calculation takes O(k) time and O(1) auxiliary space. Mapping to a table slot by modulo is O(1). A complete hash table would require O(n) storage, while collision chains or probing can change average and worst-case lookup.'));

c.push(heading('11. Experimental Performance Analysis'), para('The benchmark script uses the actual MaxHeap, mergeSort, binarySearch, and hashIndex implementations. It executes 2 warm-up runs followed by 7 measured runs for 100, 500, 1,000, 5,000, and 10,000 records. The reported value is the arithmetic mean of 7 runs. Measurements used Node.js performance.now() on the current Windows machine. System load and processor state can affect exact milliseconds.'), para('Binary Search was timed on an already constructed sorted array, so sorting preparation is excluded. The API sort cost is reported separately in the theoretical discussion.'), table(['Records','Heap ms','Merge ms','Binary ms','Hash ms','Binary comparisons','Hash collisions'], [
 ['100','0.3668','0.2114','0.0109','0.0365','7','48'],['500','3.1087','1.2032','0.0080','0.3688','9','87'],['1,000','3.9601','1.2725','0.0073','0.2999','10','324'],['5,000','21.9345','5.7744','0.0087','1.4575','13','2,264'],['10,000','33.4787','10.3842','0.0068','2.4567','14','4,220']
], [14,14,14,14,14,15,15]), ...image('screenshots/benchmark_comparison.png','Figure 11.1: Mean execution time comparison.'), heading('11.1 Comparison of Results', HeadingLevel.HEADING_2), para('Heap and Merge Sort costs generally increase as input grows. Merge Sort is slower for 100 records but is substantially faster at 5,000 and 10,000 records than repeatedly pushing and popping an incremental heap. Binary Search remains near 0.01 ms because it is timed after sorting preparation. Hash-index calculation grows with more IDs.'));

c.push(heading('12. GUI Features and Screenshots'));
const gui = [
 ['12.1 Dashboard','The dashboard displays total, pending, completed, partial, available, allocated, recent activity, inventory bars, and priority requests.','screenshots/dashboard.png','Figure 12.1: Live dashboard.'],
 ['12.2 Relief Requests','Relief Requests provides add, edit, delete, filter, and status actions. The form validates quantity and priority; duplicate IDs are rejected.','screenshots/requests.png','Figure 12.2: Relief request management.'],
 ['12.3 Resource Inventory','Inventory displays available and allocated quantities and allows stock updates.','screenshots/inventory.png','Figure 12.3: Resource inventory.'],
 ['12.4 Priority Queue','Priority Queue creates a Max Heap from pending requests and displays extraction order.','screenshots/priority.png','Figure 12.4: Priority queue.'],
 ['12.5 Resource Allocation','The allocation page supports request selection and stock preview. Allocation is capped by available inventory and remaining need.','screenshots/allocation.png','Figure 12.5: Resource allocation.'],
 ['12.6 Allocation History','Allocation History displays request ID, affected area, resource, quantity, status, and timestamp.','screenshots/history.png','Figure 12.6: Allocation history.'],
 ['12.7 Search Requests','Search Requests accepts a request ID, creates an ID-sorted array, and calls Binary Search.','screenshots/search.png','Figure 12.7: Search requests.'],
 ['12.8 Algorithm Analysis','The analysis page provides 100, 500, 1,000, 5,000, and 10,000-record experiments and live execution-time cards.','screenshots/analysis.png','Figure 12.8: Algorithm analysis.']
];
for (const [title, text, file, caption] of gui) { c.push(heading(title, HeadingLevel.HEADING_2), para(text), ...image(file, caption)); }

c.push(heading('13. Database Design'), heading('13.1 Inventory Table', HeadingLevel.HEADING_2), table(['Field','Purpose'], [['id','Primary key'],['name','Unique resource name'],['available','Unallocated stock'],['allocated','Quantity supplied'],['unit','Stock unit'],['updated_at','Last update']], [32,68]), heading('13.2 Requests Table', HeadingLevel.HEADING_2), table(['Field','Purpose'], [['id','Unique request ID'],['area','Affected area'],['location','Detailed location'],['resource','Requested resource'],['quantity','Required quantity'],['priority','Urgency 1–100'],['status','Pending, Partial or Completed'],['allocated_quantity','Quantity allocated'],['notes','Operational details'],['created_at','Creation timestamp'],['updated_at','Update timestamp']], [32,68]), heading('13.3 Allocations Table', HeadingLevel.HEADING_2), table(['Field','Purpose'], [['id','Allocation record ID'],['request_id','Related request'],['area','Affected area'],['resource','Supplied resource'],['requested_quantity','Original quantity'],['allocated_quantity','Quantity supplied'],['status','Completed or Partial'],['created_at','Allocation timestamp']], [32,68]));

c.push(heading('14. Testing and Results'), para('The project was tested using Node.js unit tests and HTTP API smoke tests. The final suite contains 8 tests and all 8 pass.'), table(['Test Area','Tested Behavior','Result'], [
 ['Max Heap','Highest-priority extraction','Pass'],['Equal-priority Heap','Older request is extracted first','Pass'],['Merge Sort','Descending priority order','Pass'],['Binary Search','Existing and missing IDs','Pass'],['Dashboard API','Live totals and inventory','Pass'],['Request CRUD','Create, duplicate, update and delete','Pass'],['Allocation and Priority API','Heap processing and history','Pass'],['Analysis API','1,000-record live result','Pass']
], [28,52,20]), heading('14.1 Edge Cases', HeadingLevel.HEADING_2), ...bullets(['Duplicate request IDs are rejected','Missing records return a safe false search result','Invalid quantity and priority values are rejected','Completed requests cannot be allocated twice','A missing resource produces a clear error','Partial stock creates Partial status','Full stock creates Completed status','Deleting a request removes related allocation history']));

c.push(heading('15. User Guide'), ...bullets(['Open a terminal in the project folder','Run npm install','Run npm start','Open http://localhost:3000','Run npm test','Add a valid relief request','Try the same ID twice to demonstrate duplicate validation','Open Priority Queue and Process Highest','Allocate a request and inspect stock','Open Search Requests and try REQ-1001 and REQ-9999','Run 100, 500, 1,000, 5,000 and 10,000-record experiments']));

c.push(heading('16. Viva Questions and Answers'), table(['Question','Answer'], [
 ['Why use a heap?','Logarithmic insert and extraction for urgent request priority.'],['Is this heap sort?','No. It is an array-based priority heap, not heap sort.'],['What is heap complexity?','Push and pop are O(log n); peek is O(1).'],['Why merge sort?','It demonstrates divide and conquer with O(n log n).'],['Where is merge sort used?','The algorithm analysis endpoint synthetic sorting experiment.'],['Why binary search?','Request IDs are lexicographically sorted before search.'],['What is binary-search complexity?','O(1) best, O(log n) average and worst.'],['Is a BST implemented?','No. The lecture concept is discussed, but search is array-based.'],['How does hashing work?','A hash value is calculated and modulo maps it to a slot.'],['Is there a hash table?','No complete hash table or collision-resolution structure is implemented.'],['What is partial allocation?','Stock is lower than remaining need, so only available stock is supplied.'],['How is over-allocation prevented?','allocated = min(available stock, remaining need).'],['How are equal priorities handled?','Older timestamps are given priority.'],['How is data persistent?','SQLite stores operational data on disk.'],['Which lecture covers merge sort?','Lecture 11.'],['Which lecture covers heaps?','Lecture 14.'],['Which lecture covers hashing?','Lecture 15.']
], [38,62]));

c.push(heading('17. Conclusion'), para('The revised project report distinguishes implemented algorithms from related lecture concepts, accurately documents auxiliary and total storage, and explains sorting-preparation cost for Binary Search. It includes measured benchmark results from the actual source code and real application screenshots. The project provides persistent relief-resource management, a priority heap, sorting and search demonstrations, and a professional GUI.'));

c.push(heading('18. References'), ...bullets(['Course Lectures: Lecture 10 Sorting I, Lecture 11 Sorting II, Lecture 12 Sorting III, Lecture 13 Trees and BST, Lecture 14 Heaps and Priority Queues, Lecture 15 Hashing','Node.js Documentation: https://nodejs.org/docs/','Express Documentation: https://expressjs.com/','better-sqlite3: https://github.com/WiseLibs/better-sqlite3','SQLite Documentation: https://sqlite.org/docs.html','MDN Web Docs: https://developer.mozilla.org/']));

const doc = new Document({
  creator: 'Laiba Mushtaq', title: 'Smart Disaster Relief Resource Allocation System - Revised AOA Report', subject: 'Analysis of Algorithms',
  sections: [{
    properties: {},
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Smart ReliefOps | BAI-23F-062', color: '738096', size: 18 })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Page ' }), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun({ text: '  |  Analysis of Algorithms' })] })] }) },
    children: c
  }]
});

const out = path.join(project, 'report', 'Laiba_Mushtaq_BAI-23F-062_AOA_Project_Report.docx');
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(out, buffer);
console.log(out);
