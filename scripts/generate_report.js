import fs from 'node:fs';
import path from 'node:path';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, PageBreak, ImageRun, Header, Footer,
  PageNumber, ShadingType
} from 'docx';

const outDir = path.resolve('report');
fs.mkdirSync(outDir, { recursive: true });

const border = { style: BorderStyle.SINGLE, size: 1, color: 'D9E2F3' };
const borders = { top: border, bottom: border, left: border, right: border };

function heading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({ text, heading: level, spacing: { before: 260, after: 120 } });
}
function paragraph(text, bold = false) {
  return new Paragraph({ children: [new TextRun({ text, bold })], spacing: { after: 120, line: 276 } });
}
function bullets(items) {
  return items.map((text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 70 } }));
}
function table(headers, rows, widths) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders,
    rows: [
      new TableRow({ children: headers.map((h, i) => new TableCell({ borders, width: { size: widths?.[i] || 20, type: WidthType.PERCENTAGE }, shading: { fill: '183153', type: ShadingType.CLEAR }, children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: 'FFFFFF' })] })] })) }),
      ...rows.map((row) => new TableRow({ children: row.map((value, i) => new TableCell({ borders, width: { size: widths?.[i] || 20, type: WidthType.PERCENTAGE }, children: [new Paragraph({ text: String(value) })] })) }))
    ]
  });
}
function screenshot(title, file) {
  const full = path.resolve(file);
  if (!fs.existsSync(full)) return [heading(title, HeadingLevel.HEADING_2), paragraph(`Screenshot unavailable: ${file}`)];
  const bytes = fs.readFileSync(full);
  return [
    heading(title, HeadingLevel.HEADING_2),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80, after: 120 }, children: [new ImageRun({ data: bytes, transformation: { width: 620, height: 385 }, type: 'png' })] })
  ];
}

const children = [];

children.push(
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 700, after: 180 }, children: [new TextRun({ text: 'SMIU UNIVERSITY', bold: true, size: 34, color: '183153' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: 'Department of Artificial Intelligence', bold: true, size: 26 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 250 }, children: [new TextRun({ text: 'ANALYSIS OF ALGORITHMS PROJECT', bold: true, size: 32 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: 'Smart Disaster Relief Resource Allocation System', bold: true, size: 28, color: '2D63D4' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600 }, children: [new TextRun({ text: 'Name: Laiba Mushtaq', bold: true, size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'ID: BAI-23F-062', bold: true, size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'Subject: Analysis of Algorithm', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'Instructor: Azeem Inam', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'Semester: 7A', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 280 }, children: [new TextRun({ text: 'Academic Project Report', bold: true, size: 20, color: '738096' })] }),
  new PageBreak()
);

children.push(
  heading('Abstract'),
  paragraph('This report presents the Smart Disaster Relief Resource Allocation System, an individual application developed for Analysis of Algorithms. The system manages disaster relief requests, inventory, priority processing, partial and complete resource allocation, request search, allocation history, and algorithm performance measurement. The application uses a Max Heap for urgent request prioritization, Merge Sort for descending priority ordering, Binary Search for sorted request-ID lookup, and a deterministic hash-index calculation for hashing analysis. It is implemented using Node.js, Express, SQLite, HTML, CSS, and JavaScript. Algorithm correctness was validated using Node.js unit tests, and application behavior was validated using HTTP API smoke tests. The tested suite passed 7 of 7 tests.'),
  heading('Table of Contents'),
  ...[
    '1. Introduction', '2. Problem Statement', '3. Project Objectives', '4. Proposed Solution',
    '5. System Requirements', '6. System Architecture', '7. Application Workflow',
    '8. Algorithm Selection and Justification', '9. Algorithm Implementation',
    '10. Theoretical Complexity Analysis', '11. Experimental Performance Analysis',
    '12. GUI and Application Features', '13. Database Design', '14. Testing and Results',
    '15. User Guide', '16. Viva Questions and Answers', '17. Conclusion', '18. References'
  ].map((item) => new Paragraph({ text: item, spacing: { after: 60 } }))
);

children.push(new PageBreak(), heading('1. Introduction'), paragraph('Relief organizations frequently receive multiple requests for food, water, medicine, blankets, and shelter supplies during a disaster. Because available stock is limited, requests must be organized according to urgency and handled consistently. This project demonstrates how selected analysis-of-algorithms concepts can solve a practical resource-allocation problem.'), paragraph('The system is not a disaster-prediction application. It operates after an emergency by maintaining affected-area requests and inventory records, evaluating urgency, allocating available quantities, and recording distribution history.'));

children.push(heading('2. Problem Statement'), paragraph('Manual handling can make it difficult to identify the highest-priority request, prevent duplicate records, search existing requests quickly, prevent stock over-allocation, and maintain accurate allocation history. The system must apply algorithmic processing while keeping all data available after application restart.'));

children.push(heading('3. Project Objectives'), ...bullets([
  'Manage relief requests and affected-area information.',
  'Maintain centralized inventory for food, water, medicine, blankets, and shelter kits.',
  'Prioritize pending requests using explicit priority scores.',
  'Prevent allocation beyond current available inventory.',
  'Support complete and partial allocations.',
  'Provide binary-search-based record lookup.',
  'Demonstrate merge-sort and heap behavior separately from UI code.',
  'Measure actual execution time and operation counts.',
  'Provide a professional, responsive dashboard and complete operation pages.',
  'Persist requests, inventory, and allocation history in SQLite.'
]));

children.push(heading('4. Proposed Solution'), paragraph('The proposed solution combines a REST API, SQLite database, and single-page web interface. Request and inventory operations are exposed through API routes. The AOA algorithms are implemented in a separate module, allowing correctness and performance tests to execute independently of the interface.'));

children.push(heading('5. System Requirements'), heading('Software Requirements', HeadingLevel.HEADING_2), ...bullets(['Windows operating system', 'Node.js 24 or a compatible modern Node.js release', 'Google Chrome or Chromium for the interface', 'npm package manager', 'SQLite, provided locally by better-sqlite3']), heading('Dependencies', HeadingLevel.HEADING_2), ...bullets(['Express 5 for HTTP routes', 'better-sqlite3 for persistent database storage', 'Node.js test runner for unit and API tests', 'Lucide icons for interface controls', 'docx library for report generation']));

children.push(heading('6. System Architecture'), paragraph('The application follows a three-layer architecture:'), ...bullets([
  'Presentation layer: HTML, CSS, and JavaScript dashboard pages.',
  'Application/API layer: Express routes for requests, inventory, allocation, priority, search, history, and experiments.',
  'Data and algorithm layer: SQLite tables plus separate heap, merge-sort, binary-search, and hash-index implementations.'
]), table(['Layer', 'Major Responsibility', 'Technology'], [
  ['Frontend', 'Navigation, forms, tables, charts, actions', 'HTML, CSS, JavaScript'],
  ['Backend', 'Validation, stock updates, API responses', 'Node.js, Express'],
  ['Database', 'Persistent operational records', 'SQLite'],
  ['Algorithms', 'Priority, sorting, searching, hashing', 'JavaScript modules']
], [25, 45, 30]));

children.push(heading('7. Application Workflow'), ...bullets([
  'An operator creates or updates a relief request.',
  'The request is stored with ID, area, location, resource, quantity, priority, status, and notes.',
  'The Max Heap arranges pending requests by priority and older creation time for equal priorities.',
  'The operator allocates a selected request or processes the highest-priority request.',
  'The API compares remaining need with available stock.',
  'Available stock and allocated stock are updated automatically.',
  'The request becomes Completed when fully supplied or Partial when only part of it is supplied.',
  'The allocation record is stored for future history.',
  'Binary search handles direct request-ID lookup, and merge sort provides ordered priority output.'
]));

children.push(heading('8. Algorithm Selection and Justification'), paragraph('The exact lecture number for each topic could not be included in this report because the Lecture 10–15 source ZIP was not available during report preparation. The selections below are based on the topics listed in the project specification and on their direct relevance to the application.'), table(['Algorithm', 'Application Role', 'Justification', 'Complexity'], [
  ['Max Heap', 'Priority Queue', 'Efficient highest-priority extraction', 'O(log n) push/pop'],
  ['Merge Sort', 'Request ordering', 'Stable divide-and-conquer descending sort', 'O(n log n)'],
  ['Binary Search', 'Request ID search', 'Logarithmic lookup in sorted IDs', 'O(log n)'],
  ['Hash Index', 'ID indexing analysis', 'Direct calculation of a hash table slot', 'Expected O(1)']
], [18, 24, 34, 24]));

children.push(heading('9. Algorithm Implementation'), heading('9.1 Max Heap', HeadingLevel.HEADING_2), paragraph('A MaxHeap class stores requests in a heap array. push adds an item at the end and moves it upward by priority. pop removes the highest-priority item and restores heap order by moving the last item downward. If priorities are equal, the implementation uses creation time so older requests receive earlier processing.'), heading('9.2 Merge Sort', HeadingLevel.HEADING_2), paragraph('Merge Sort recursively divides the request array into halves, sorts each half, and merges the results in descending priority order. It is implemented from scratch and does not use built-in sorting for the academic algorithm.'), heading('9.3 Binary Search', HeadingLevel.HEADING_2), paragraph('Binary Search receives a request array sorted by ID, repeatedly examines the middle element, and eliminates half of the remaining search range. It returns null when the ID does not exist.'), heading('9.4 Hash Index', HeadingLevel.HEADING_2), paragraph('The DJB2-style hash function computes a numeric hash from an ID and maps it to a table slot using modulo. The application exposes hash-index behavior for experimental analysis. SQLite and Express also perform normal application storage independently of this demonstration.'));

children.push(heading('10. Theoretical Complexity Analysis'), table(['Algorithm', 'Best Case', 'Average Case', 'Worst Case', 'Space'], [
  ['Max Heap push/pop', 'O(log n)', 'O(log n)', 'O(log n)', 'O(n)'],
  ['Merge Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)'],
  ['Binary Search', 'O(1)', 'O(log n)', 'O(log n)', 'O(1) iterative'],
  ['Hash lookup slot', 'O(1)', 'O(1) expected', 'O(n) collision chain', 'O(n) table']
], [22, 17, 19, 19, 23]), paragraph('Merge Sort recurrence: T(n) = 2T(n/2) + O(n), which gives O(n log n) by the divide-and-conquer analysis. Heap insertion and removal require a root-to-leaf or leaf-to-root path, giving logarithmic time. Binary search halves the remaining interval, giving O(log n). Hash lookup is normally constant-time because the table index is directly computed, but poor distribution or collisions can increase cost.'));

children.push(heading('11. Experimental Performance Analysis'), paragraph('Experiments were generated using identical synthetic datasets with input sizes 100, 500, 1,000, 5,000, and 10,000 records. The live endpoint executes the actual implementation and reports execution time, estimated heap/sort operations, binary-search comparisons, and hash-table collisions. The following values are from one recorded run for 1,000 records and are not guaranteed to repeat exactly:'), table(['Algorithm', 'Execution Time', 'Operations / Comparisons', 'Complexity'], [
  ['Max Heap', '2.0057 ms', '10,000', 'O(log n)'],
  ['Merge Sort', '2.2530 ms', '10,000', 'O(n log n)'],
  ['Binary Search', '0.0128 ms', '10', 'O(log n)'],
  ['Hash Index', '0.2995 ms', '324 collisions', 'Expected O(1)']
], [25, 22, 28, 25]), paragraph('The measured result is consistent with the heap and merge-sort algorithms processing 1,000 items, while binary search examines only approximately log2(n) elements. Practical timing varies by processor, operating system, garbage collection, and background load. Repeated runs should be used for a final presentation graph, while the exact code and endpoint remain reproducible.'));

children.push(heading('12. GUI and Application Features'), heading('Dashboard', HeadingLevel.HEADING_2), paragraph('Displays total, pending, completed, partial, available, and allocated resources, recent request activity, inventory bars, and highest-priority requests.'), heading('Relief Requests', HeadingLevel.HEADING_2), paragraph('Supports creating, viewing, updating, deleting, filtering, and validating requests. Duplicate IDs are rejected and invalid quantities or priority values return clear validation errors.'), heading('Resource Inventory', HeadingLevel.HEADING_2), paragraph('Supports adding resources and updating available quantities and units. Stock cards show available and allocated quantities.'), heading('Priority Queue', HeadingLevel.HEADING_2), paragraph('Uses the heap implementation to display the current urgent processing order. Equal-priority requests follow older-created ordering.'), heading('Resource Allocation', HeadingLevel.HEADING_2), paragraph('Provides request selection, stock preview, complete allocation, partial allocation, insufficient-stock handling, and automatic status updates.'), heading('Allocation History', HeadingLevel.HEADING_2), paragraph('Lists processed requests with area, resource, requested quantity, allocated quantity, status, and timestamp.'), heading('Search Requests', HeadingLevel.HEADING_2), paragraph('Uses binary search to find an existing ID and handles nonexistent records safely.'), heading('Algorithm Analysis', HeadingLevel.HEADING_2), paragraph('Allows 100, 500, 1,000, 5,000, and 10,000-record experiments and displays actual execution time and operation values.'), heading('About Project', HeadingLevel.HEADING_2), paragraph('Documents project purpose, technology stack, and algorithm mapping.') );

children.push(...screenshot('Dashboard Screenshot', 'screenshots/dashboard.png'));
children.push(...screenshot('Relief Requests Screenshot', 'screenshots/requests.png'));
children.push(...screenshot('Priority Queue Screenshot', 'screenshots/priority.png'));
children.push(...screenshot('Allocation Screenshot', 'screenshots/allocation.png'));
children.push(...screenshot('Algorithm Analysis Screenshot', 'screenshots/analysis.png'));

children.push(heading('13. Database Design'), heading('Inventory Table', HeadingLevel.HEADING_2), table(['Field', 'Purpose'], [['id', 'Primary key'], ['name', 'Unique resource name'], ['available', 'Unallocated stock'], ['allocated', 'Quantity already supplied'], ['unit', 'kg, litres, kits, or units'], ['updated_at', 'Last stock update timestamp']], [35, 65]), heading('Requests Table', HeadingLevel.HEADING_2), table(['Field', 'Purpose'], [['id', 'Unique text request ID'], ['area', 'Affected area'], ['location', 'Detailed location'], ['resource', 'Requested resource'], ['quantity', 'Required quantity'], ['priority', 'Urgency score from 1 to 100'], ['status', 'Pending, Partial, or Completed'], ['allocated_quantity', 'Quantity allocated so far'], ['notes', 'Optional operational details'], ['created_at', 'Record creation timestamp'], ['updated_at', 'Last update timestamp']], [35, 65]), heading('Allocations Table', HeadingLevel.HEADING_2), table(['Field', 'Purpose'], [['id', 'Allocation record ID'], ['request_id', 'Related request'], ['area', 'Affected area'], ['resource', 'Supplied resource'], ['requested_quantity', 'Original requested quantity'], ['allocated_quantity', 'Quantity supplied in this operation'], ['status', 'Partial or Completed'], ['created_at', 'Allocation timestamp']], [35, 65]));

children.push(heading('14. Testing and Results'), paragraph('The project was tested using Node.js unit tests and HTTP API smoke tests. The complete suite passed 7 of 7 tests.'), table(['Test Area', 'Verification', 'Result'], [
  ['Max Heap', 'Priority extraction order', 'Pass'],
  ['Merge Sort', 'Descending priority output', 'Pass'],
  ['Binary Search', 'Existing and missing IDs', 'Pass'],
  ['Dashboard API', 'Live totals and inventory', 'Pass'],
  ['Request CRUD', 'Create, duplicate, update, delete', 'Pass'],
  ['Search API', 'Existing and nonexistent lookup', 'Pass'],
  ['Allocation API', 'Priority processing and history', 'Pass'],
  ['Analysis API', 'Actual 1,000-record measurement', 'Pass']
], [24, 48, 28]), heading('Edge Cases Covered', HeadingLevel.HEADING_2), ...bullets(['Duplicate request IDs are rejected with HTTP 409.', 'Missing request IDs return HTTP 404 or a false search result.', 'Invalid quantity and priority values are rejected.', 'Completed requests cannot be allocated again.', 'No inventory resource produces a clear error.', 'Partial stock is allocated and status becomes Partial.', 'Full stock produces Completed status.', 'Deleting a request removes its allocation history records.']));

children.push(heading('15. User Guide'), heading('Installation', HeadingLevel.HEADING_2), ...bullets(['Open a terminal in the disaster-relief-system folder.', 'Run npm install.', 'Run npm start.', 'Open http://localhost:3000 in a browser.', 'Run npm test to execute the test suite.']), heading('Main Demonstration Sequence', HeadingLevel.HEADING_2), ...bullets(['Show the dashboard totals and stock status.', 'Open Relief Requests and create a valid request.', 'Try adding the same ID again to demonstrate duplicate validation.', 'Open Priority Queue and show heap processing order.', 'Open Resource Allocation and allocate a request.', 'Open Allocation History and show the stored record.', 'Open Search Requests and search existing and nonexistent IDs.', 'Open Algorithm Analysis and run multiple input sizes.', 'Open About Project to summarize technology and algorithm mapping.']));

children.push(heading('16. Viva Questions and Answers'), table(['Question', 'Simple Answer'], [
  ['Why did you use a heap?', 'It keeps the highest-priority request available for O(log n) insertion and removal.'],
  ['What is the heap time complexity?', 'Insertion and removal are O(log n); obtaining the next item is O(1).'],
  ['Why use merge sort?', 'It provides O(n log n) sorting and demonstrates divide and conquer.'],
  ['Why is binary search used?', 'Request IDs are sorted for lookup, so binary search can eliminate half the data each step.'],
  ['Why use hashing?', 'Hashing gives an expected O(1) index for direct ID lookup, with collision handling still relevant.'],
  ['What is partial allocation?', 'It occurs when available stock is less than the remaining requested quantity.'],
  ['How does equal priority behave?', 'The heap comparison uses creation time, so older requests are processed first.'],
  ['How are allocations prevented from overusing stock?', 'The allocated quantity is min(available stock, remaining request quantity).'],
  ['How is data persistent?', 'SQLite stores requests, inventory, and allocation history on disk.'],
  ['Why is the heap implemented from scratch?', 'It demonstrates the academic algorithm directly without a built-in priority queue substitute.']
], [38, 62]));

children.push(heading('17. Conclusion'), paragraph('The project successfully integrates operational disaster-relief management with practical algorithm analysis. It provides persistent request and inventory management, real-time priority processing, search, allocation history, and a professional GUI. The Max Heap, Merge Sort, Binary Search, and hash-index implementation provide clear learning outcomes and measurable algorithm behavior. The tested implementation meets the project requirements and provides a practical base for demonstration and viva examination.'));

children.push(heading('18. References'), ...[
  'Node.js Documentation: https://nodejs.org/docs/',
  'Express Documentation: https://expressjs.com/',
  'better-sqlite3 GitHub Project: https://github.com/WiseLibs/better-sqlite3',
  'SQLite Documentation: https://sqlite.org/docs.html',
  'MDN Web Docs: https://developer.mozilla.org/',
  'Course Lecture Materials: Lectures 10–15; exact numbering could not be verified because the lecture ZIP was unavailable during report generation.'
].map((text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 70 } })));

const doc = new Document({
  creator: 'Laiba Mushtaq',
  title: 'Smart Disaster Relief Resource Allocation System - AOA Project Report',
  subject: 'Analysis of Algorithms',
  description: 'University project report for the Smart Disaster Relief Resource Allocation System',
  sections: [{
    properties: {},
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Smart ReliefOps | AOA Project', color: '738096', size: 18 })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Page ' }), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun({ text: '  |  BAI-23F-062' })] })] }) },
    children
  }]
});

const file = path.join(outDir, 'Laiba_Mushtaq_BAI-23F-062_AOA_Project_Report.docx');
Packer.toBuffer(doc).then((buffer) => fs.writeFileSync(file, buffer)).then(() => console.log(file));
