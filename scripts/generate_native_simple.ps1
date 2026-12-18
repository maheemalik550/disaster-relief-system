$ErrorActionPreference = 'Stop'
Get-Process WINWORD -ErrorAction SilentlyContinue | Stop-Process -Force
$out = 'C:\Users\Kamran tech\disaster-relief-system\report\Laiba_Mushtaq_BAI-23F-062_AOA_Project_Report.docx'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
$doc = $word.Documents.Add()
$sel = $word.Selection

function Add-Text($text, $style='Normal') {
    $sel.Style = $style
    $sel.TypeText($text)
    $sel.TypeParagraph()
}
function Add-Heading($text, $level=1) {
    $sel.Style = "Heading $level"
    $sel.TypeText($text)
    $sel.TypeParagraph()
}
function Add-Bullets($items) {
    foreach($item in $items) { $sel.Style='List Bullet'; $sel.TypeText($item); $sel.TypeParagraph() }
}

$sel.ParagraphFormat.Alignment = 1
Add-Text 'SMIU UNIVERSITY' 'Title'
Add-Text 'Department of Artificial Intelligence'
$sel.Font.Bold = $true
Add-Text 'ANALYSIS OF ALGORITHMS PROJECT'
$sel.Font.Bold = $false
Add-Text 'Smart Disaster Relief Resource Allocation System' 'Subtitle'
Add-Text ''
$sel.Font.Bold = $true
Add-Text 'Name: Laiba Mushtaq'
Add-Text 'ID: BAI-23F-062'
$sel.Font.Bold = $false
Add-Text 'Subject: Analysis of Algorithm'
Add-Text 'Instructor: Azeem Inam'
Add-Text 'Semester: 7A'
$sel.ParagraphFormat.Alignment = 0
$sel.InsertBreak(7)

Add-Heading 'Abstract'
Add-Text 'This report presents the Smart Disaster Relief Resource Allocation System, an individual Analysis of Algorithms application. The system manages disaster relief requests, resource inventory, priority processing, complete and partial allocation, request search, allocation history, and algorithm performance measurement. The implementation uses a Max Heap, Merge Sort, Binary Search, and a deterministic hash-index calculation. The application uses Node.js, Express, SQLite, HTML, CSS, and JavaScript. It was validated using Node.js unit tests and HTTP API smoke tests. The complete verified suite passed 7 of 7 tests.'

Add-Heading 'Table of Contents'
Add-Bullets @('1. Introduction','2. Problem Statement','3. Project Objectives','4. Proposed Solution','5. System Requirements','6. System Architecture','7. Application Workflow','8. Algorithm Selection','9. Implementation','10. Complexity Analysis','11. Experimental Analysis','12. GUI Features','13. Database Design','14. Testing and Results','15. User Guide','16. Viva Questions','17. Conclusion','18. References')

Add-Heading '1. Introduction'
Add-Text 'Relief organizations receive many requests for food, water, medicine, blankets, shelter supplies, and other emergency materials. Limited stock requires urgent requests to receive priority. This project demonstrates how heaps, sorting, search, hashing, and performance measurement solve a practical resource-allocation problem. The system is post-disaster management software, not disaster prediction software.'

Add-Heading '2. Problem Statement'
Add-Text 'Manual processing makes it difficult to identify urgent requests, prevent duplicate IDs, search records, control stock, avoid over-allocation, and maintain accurate distribution history.'

Add-Heading '3. Project Objectives'
Add-Bullets @('Manage relief requests and affected areas','Maintain food, water, medicine, blankets, and shelter inventory','Process the highest-priority pending request first','Prevent allocation beyond available stock','Support complete and partial allocation','Search request records by request ID','Implement and test algorithms independently','Measure actual execution time and operation counts','Provide a professional responsive dashboard','Persist operational data in SQLite')

Add-Heading '4. Proposed Solution'
Add-Text 'The application combines an Express REST API, SQLite database, and single-page web interface. Request and inventory operations are exposed through API routes. Algorithm code is separate from the interface, allowing correctness and performance tests to execute independently.'

Add-Heading '5. System Requirements'
Add-Heading 'Software' 2
Add-Bullets @('Windows operating system','Node.js','npm package manager','SQLite through better-sqlite3','Modern web browser')
Add-Heading 'Dependencies' 2
Add-Bullets @('Express 5','better-sqlite3','Lucide icons','Node.js test runner','Microsoft Word automation')

Add-Heading '6. System Architecture'
Add-Text 'Presentation Layer: HTML, CSS, and JavaScript pages provide navigation, forms, tables, charts, and controls.'
Add-Text 'Application Layer: Node.js and Express validate requests, update inventory, allocate stock, and return API responses.'
Add-Text 'Data Layer: SQLite persistently stores inventory, relief requests, and allocation records.'
Add-Text 'Algorithm Layer: A separate JavaScript module implements the heap, merge sort, binary search, and hash index.'

Add-Heading '7. Application Workflow'
Add-Bullets @('Create or update a relief request','Store request ID, area, location, resource, quantity, priority, and notes','Insert pending requests into a Max Heap','Extract the highest-priority request','Compare remaining need with available inventory','Allocate min(available stock, remaining need)','Update available and allocated quantities','Mark the request Completed or Partial','Record the allocation in history','Use Binary Search for direct request-ID lookup')

Add-Heading '8. Algorithm Selection and Justification'
Add-Text 'The supplied Lecture 10–15 ZIP was unavailable, so exact lecture numbers could not be independently verified. The selections below match the lecture topics and project specification.'
Add-Bullets @('Max Heap: priority queue and next-request processing','Merge Sort: descending priority ordering','Binary Search: request-ID lookup','Hash Index: expected constant-time ID slot calculation')

Add-Heading '9. Algorithm Implementation'
Add-Heading '9.1 Max Heap' 2
Add-Text 'The heap stores request objects in an array. push adds the item and moves it upward by priority. pop removes the maximum item and restores heap order downward. Equal priorities use creation time, so older requests are processed first.'
Add-Heading '9.2 Merge Sort' 2
Add-Text 'Merge Sort recursively divides the array into halves, sorts each half, and merges the results in descending priority order. It is implemented without built-in sorting.'
Add-Heading '9.3 Binary Search' 2
Add-Text 'Binary Search receives an array sorted by request ID, examines the middle item, and removes half of the remaining range for every unsuccessful step.'
Add-Heading '9.4 Hash Index' 2
Add-Text 'The hash function processes request-ID characters and calculates a table-slot index using modulo. SQLite stores the actual application records independently.'

Add-Heading '10. Theoretical Complexity Analysis'
Add-Text 'Max Heap push/pop: O(log n), with O(n) heap space.'
Add-Text 'Merge Sort: O(n log n) in best, average, and worst cases, with O(n) auxiliary space.'
Add-Text 'Binary Search: O(1) best case, O(log n) average and worst cases, with O(1) iterative space.'
Add-Text 'Hash lookup: expected O(1); collision chains can make lookup O(n) in the worst case.'
Add-Text 'Merge Sort recurrence: T(n) = 2T(n/2) + O(n), giving O(n log n).'

Add-Heading '11. Experimental Performance Analysis'
Add-Text 'Supported sizes are 100, 500, 1,000, 5,000, and 10,000 records. The API executes the actual implementation and reports execution time, operations, comparisons, and hash collisions.'
Add-Bullets @('Max Heap, 1,000 records: 2.0057 ms, 10,000 operations','Merge Sort, 1,000 records: 2.2530 ms, 10,000 comparisons','Binary Search, 1,000 records: 0.0128 ms, 10 comparisons','Hash Index, 1,000 records: 0.2995 ms, 324 collisions')
Add-Text 'These exact values came from one recorded execution. Results vary with processor, memory, operating system, and background load.'

Add-Heading '12. GUI and Application Features'
Add-Heading 'Dashboard' 2
Add-Text 'Displays total, pending, completed, partial, available, allocated, recent activity, inventory bars, and highest-priority requests.'
Add-Heading 'Relief Requests' 2
Add-Text 'Supports add, view, update, delete, filter, and validation operations. Duplicate IDs are rejected and invalid values receive clear errors.'
Add-Heading 'Resource Inventory' 2
Add-Text 'Supports adding resources and updating available quantities and units.'
Add-Heading 'Priority Queue' 2
Add-Text 'Uses the heap to display the urgent processing order.'
Add-Heading 'Resource Allocation' 2
Add-Text 'Provides request selection, stock preview, complete allocation, partial allocation, insufficient-stock handling, and status updates.'
Add-Heading 'Allocation History' 2
Add-Text 'Displays request, area, resource, quantities, status, and timestamp.'
Add-Heading 'Search Records' 2
Add-Text 'Uses Binary Search to find a request ID and handles nonexistent IDs safely.'
Add-Heading 'Algorithm Analysis' 2
Add-Text 'Allows 100 to 10,000-record experiments and displays execution-time cards and a comparison chart.'
Add-Heading 'About Project' 2
Add-Text 'Documents project purpose, technology, and algorithm mapping.'

Add-Heading '13. Database Design'
Add-Heading 'Inventory Table' 2
Add-Text 'Fields: id, name, available, allocated, unit, and updated_at.'
Add-Heading 'Requests Table' 2
Add-Text 'Fields: id, area, location, resource, quantity, priority, status, allocated_quantity, notes, created_at, and updated_at.'
Add-Heading 'Allocations Table' 2
Add-Text 'Fields: id, request_id, area, resource, requested_quantity, allocated_quantity, status, and created_at.'

Add-Heading '14. Testing and Results'
Add-Text 'The complete Node.js suite passed 7 of 7 tests.'
Add-Bullets @('Max Heap: priority extraction passed','Merge Sort: descending priority output passed','Binary Search: existing and missing IDs passed','Dashboard API: live totals and inventory passed','Request CRUD: create, duplicate, update, delete passed','Search API: existing and missing lookup passed','Allocation API: priority processing and history passed','Analysis API: 1,000-record live measurement passed')
Add-Heading 'Edge Cases Covered' 2
Add-Bullets @('Duplicate request IDs are rejected','Missing records return a safe response','Invalid quantity and priority values are rejected','Completed requests cannot be allocated twice','Missing inventory produces an error','Partial stock creates Partial status','Full stock creates Completed status','Deleting a request removes related history records')

Add-Heading '15. User Guide'
Add-Bullets @('Open the project terminal','Run npm install','Run npm start','Open http://localhost:3000','Run npm test','Create a request and demonstrate duplicate validation','Open Priority Queue','Allocate a request and inspect stock and history','Search an existing and nonexistent ID','Run the algorithm experiments')

Add-Heading '16. Viva Questions and Answers'
Add-Bullets @('Why did you use a heap? It keeps the highest-priority request available for logarithmic insertion/removal.','Why merge sort? It demonstrates divide and conquer with O(n log n) worst-case time.','Why binary search? Sorted IDs allow each step to eliminate half the remaining records.','Why hashing? It provides expected O(1) indexing; collisions remain a theoretical concern.','What is partial allocation? Available stock is less than remaining need.','How are equal priorities handled? Older-created requests are processed first.','How is over-allocation prevented? Allocation is min(available stock, remaining need).','How is data persistent? SQLite stores all operational data on disk.','Why from-scratch algorithms? They directly demonstrate academic behavior.')

Add-Heading '17. Conclusion'
Add-Text 'The project successfully integrates operational disaster-relief management with practical algorithm analysis. It provides persistent request and inventory data, priority processing, search, allocation history, and a professional GUI. The Max Heap, Merge Sort, Binary Search, and hash-index implementation provide clear learning outcomes and measurable behavior.'

Add-Heading '18. References'
Add-Bullets @('Node.js Documentation: https://nodejs.org/docs/','Express Documentation: https://expressjs.com/','better-sqlite3 Project: https://github.com/WiseLibs/better-sqlite3','SQLite Documentation: https://sqlite.org/docs.html','MDN Web Docs: https://developer.mozilla.org/','Course Lecture Materials: Lectures 10–15; exact lecture numbering could not be verified.')

try {
    $doc.SaveAs2($out, 16)
} finally {
    $doc.Close($false)
    $word.Quit()
    [Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null
    [Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    [GC]::Collect()
}
Write-Output $out
