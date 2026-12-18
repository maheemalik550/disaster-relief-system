$ErrorActionPreference = 'Stop'
$project = 'C:\Users\Kamran tech\disaster-relief-system'
$outDir = Join-Path $project 'report'
$outFile = Join-Path $outDir 'Laiba_Mushtaq_BAI-23F-062_AOA_Project_Report.docx'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
$doc = $word.Documents.Add()

function Add-Text($text, $style = $null, $bold = $false, $size = $null, $align = $null) {
    $range = $doc.Range()
    $range.Collapse(0)
    $range.Text = $text
    if ($style) { $range.Style = $style }
    if ($bold) { $range.Bold = 1 }
    if ($size) { $range.Font.Size = $size }
    if ($align) { $range.ParagraphFormat.Alignment = $align }
    $range.InsertParagraphAfter()
}

function Add-Heading($text, $level = 1) {
    $range = $doc.Range()
    $range.Collapse(0)
    $range.Text = $text
    $range.Style = "Heading $level"
    $range.InsertParagraphAfter()
}

function Add-Bullets($items) {
    foreach ($item in $items) {
        $range = $doc.Range()
        $range.Collapse(0)
        $range.Text = $item
        $range.Style = 'List Bullet'
        $range.InsertParagraphAfter()
    }
}

function Add-Table($headers, $rows) {
    $table = $doc.Tables.Add($doc.Range(), $rows.Count + 1, $headers.Count)
    $table.Style = 'Table Grid'
    $table.Borders.InsideLineStyle = 1
    $table.Borders.OutsideLineStyle = 1
    for ($c = 0; $c -lt $headers.Count; $c++) {
        $cell = $table.Cell(1, $c + 1)
        $cell.Range.Text = $headers[$c]
        $cell.Range.Bold = 1
        $cell.Shading.BackgroundPatternColor = 0x33536B
        $cell.Range.Font.Color = 0xFFFFFF
    }
    for ($r = 0; $r -lt $rows.Count; $r++) {
        for ($c = 0; $c -lt $headers.Count; $c++) {
            $table.Cell($r + 2, $c + 1).Range.Text = [string]$rows[$r][$c]
        }
    }
    $table.Range.InsertParagraphAfter()
}

$center = 1
Add-Text 'SMIU UNIVERSITY' 'Title' $true 26 $center
Add-Text 'Department of Artificial Intelligence' $null $true 16 $center
Add-Text 'ANALYSIS OF ALGORITHMS PROJECT' $null $true 20 $center
Add-Text 'Smart Disaster Relief Resource Allocation System' 'Subtitle' $true 18 $center
Add-Text ''
Add-Text 'Name: Laiba Mushtaq' $null $true 16 $center
Add-Text 'ID: BAI-23F-062' $null $true 16 $center
Add-Text 'Subject: Analysis of Algorithm' $null $false 14 $center
Add-Text 'Instructor: Azeem Inam' $null $false 14 $center
Add-Text 'Semester: 7A' $null $false 14 $center
Add-Text ''

$doc.Range().InsertBreak(7)

Add-Heading 'Abstract'
Add-Text 'This report presents the Smart Disaster Relief Resource Allocation System, an individual Analysis of Algorithms application. The system manages disaster relief requests, resource inventory, urgency-based priority processing, complete and partial allocation, request search, allocation history, and experimental algorithm measurement. The implementation uses a Max Heap, Merge Sort, Binary Search, and a deterministic hash-index calculation. The application uses Node.js, Express, SQLite, HTML, CSS, and JavaScript. It was validated using Node.js unit tests and HTTP API smoke tests. The complete verified suite passed 7 of 7 tests.'

Add-Heading 'Table of Contents'
Add-Bullets @('1. Introduction','2. Problem Statement','3. Project Objectives','4. Proposed Solution','5. System Requirements','6. System Architecture','7. Application Workflow','8. Algorithm Selection','9. Implementation','10. Complexity Analysis','11. Experimental Analysis','12. GUI Features','13. Database Design','14. Testing and Results','15. User Guide','16. Viva Questions','17. Conclusion','18. References')

Add-Heading '1. Introduction'
Add-Text 'Relief organizations receive many requests for food, water, medicine, blankets, shelter supplies, and other emergency materials. Limited stock requires urgent requests to receive priority. This project demonstrates how sorting, heap priority queues, binary search, hashing concepts, and performance measurement solve the practical resource-allocation problem. The system is post-disaster management software, not disaster prediction software.'

Add-Heading '2. Problem Statement'
Add-Text 'Manual processing makes it difficult to identify urgent requests, prevent duplicate IDs, search records, control stock, avoid over-allocation, and maintain accurate distribution history. The application addresses these problems with deterministic processing and persistent database records.'

Add-Heading '3. Project Objectives'
Add-Bullets @('Manage relief requests and affected areas','Maintain food, water, medicine, blankets, and shelter inventory','Process the highest-priority pending request first','Prevent allocation beyond available stock','Support complete and partial allocation','Search request records by request ID','Implement and test algorithms independently','Measure actual execution time and operation counts','Provide a professional responsive dashboard','Persist all operational data in SQLite')

Add-Heading '4. Proposed Solution'
Add-Text 'The application combines an Express REST API, SQLite database, and single-page web interface. Request and inventory operations are exposed through API routes. The algorithm module is separate from the interface, so heap, sorting, search, and hash behavior can be tested independently.'

Add-Heading '5. System Requirements'
Add-Heading 'Software Requirements' 2
Add-Bullets @('Windows operating system','Node.js','npm package manager','SQLite through better-sqlite3','Modern web browser','Microsoft Word for report viewing')
Add-Heading 'Dependencies' 2
Add-Bullets @('Express 5 for HTTP routes','better-sqlite3 for database storage','Lucide icons for interface controls','Node.js test runner for unit and API tests','docx and Microsoft Word automation for documentation')

Add-Heading '6. System Architecture'
Add-Table @('Layer','Responsibility','Technology') @(
 @('Presentation','Navigation, forms, tables, charts, actions','HTML, CSS, JavaScript'),
 @('Application','Validation, allocation, API responses','Node.js, Express'),
 @('Data','Persistent operational records','SQLite'),
 @('Algorithms','Priority, sorting, search, hashing','JavaScript modules')
)

Add-Heading '7. Application Workflow'
Add-Bullets @('Create or update a relief request','Store ID, area, location, resource, quantity, priority, and notes','Insert pending requests into a Max Heap','Extract the highest-priority request','Compare remaining need with available inventory','Allocate min(available stock, remaining need)','Update available and allocated quantities','Mark the request Completed or Partial','Record the allocation in the history table','Use Binary Search for direct request-ID lookup')

Add-Heading '8. Algorithm Selection and Justification'
Add-Text 'The supplied Lecture 10–15 ZIP was unavailable, so exact lecture numbers could not be independently verified. The following selections match the lecture topics and project specification.'
Add-Table @('Algorithm','Application Role','Justification','Complexity') @(
 @('Max Heap','Priority queue','Extract urgent requests efficiently','O(log n) insert/pop'),
 @('Merge Sort','Priority ordering','Divide-and-conquer sorting','O(n log n)'),
 @('Binary Search','Request ID lookup','Logarithmic search in sorted IDs','O(log n)'),
 @('Hash Index','ID slot analysis','Direct expected constant-time index','Expected O(1)')
)

Add-Heading '9. Algorithm Implementation'
Add-Heading '9.1 Max Heap' 2
Add-Text 'The heap stores request objects in an array. push adds the item and moves it upward by priority. pop removes the maximum item and restores heap order downward. Equal priorities are resolved by creation time, so older requests are processed first.'
Add-Heading '9.2 Merge Sort' 2
Add-Text 'Merge Sort recursively divides the array into halves, sorts each half, and merges the results in descending priority order. It is implemented without a built-in sorting operation.'
Add-Heading '9.3 Binary Search' 2
Add-Text 'Binary Search receives an array sorted by request ID, examines the middle item, and removes half of the remaining range for every unsuccessful step.'
Add-Heading '9.4 Hash Index' 2
Add-Text 'The hash function processes request-ID characters and calculates a table-slot index using modulo. It is used for the hashing analysis demonstration, while SQLite stores the actual database records.'

Add-Heading '10. Theoretical Complexity Analysis'
Add-Table @('Algorithm','Best','Average','Worst','Space') @(
 @('Heap push/pop','O(log n)','O(log n)','O(log n)','O(n)'),
 @('Merge Sort','O(n log n)','O(n log n)','O(n log n)','O(n)'),
 @('Binary Search','O(1)','O(log n)','O(log n)','O(1) iterative'),
 @('Hash lookup','O(1)','O(1) expected','O(n) collision chain','O(n)')
)
Add-Text 'Merge Sort recurrence: T(n) = 2T(n/2) + O(n), giving O(n log n). Heap insertion/removal follow a logarithmic heap path. Binary Search halves the remaining interval, giving O(log n). Hash lookup is normally constant-time, but collisions can increase cost.'

Add-Heading '11. Experimental Performance Analysis'
Add-Text 'Supported experiment sizes are 100, 500, 1,000, 5,000, and 10,000 records. The API executes the actual implementation and reports time, estimated operations, comparisons, and hash collisions.'
Add-Table @('Algorithm','Recorded 1,000-Record Time','Operations / Comparisons','Complexity') @(
 @('Max Heap','2.0057 ms','10,000','O(log n)'),
 @('Merge Sort','2.2530 ms','10,000','O(n log n)'),
 @('Binary Search','0.0128 ms','10','O(log n)'),
 @('Hash Index','0.2995 ms','324 collisions','Expected O(1)')
)
Add-Text 'These exact values came from one recorded execution. Results vary with processor, memory, operating system, and background load. The application should be rerun several times for a final presentation graph.'

Add-Heading '12. GUI and Application Features'
Add-Heading 'Dashboard' 2
Add-Text 'Displays total, pending, completed, partial, available, allocated, recent activity, inventory bars, and highest-priority requests.'
Add-Heading 'Relief Requests' 2
Add-Text 'Supports add, view, update, delete, filter, and validate operations. Duplicate IDs are rejected and invalid values receive clear validation errors.'
Add-Heading 'Resource Inventory' 2
Add-Text 'Supports adding resources and updating available quantities and units. Inventory cards show available and allocated quantities.'
Add-Heading 'Priority Queue' 2
Add-Text 'Uses the heap to display the current urgent processing order.'
Add-Heading 'Resource Allocation' 2
Add-Text 'Provides request selection, stock preview, complete allocation, partial allocation, insufficient stock handling, and automatic status updates.'
Add-Heading 'Allocation History' 2
Add-Text 'Displays the affected area, request, resource, allocated quantity, status, and timestamp.'
Add-Heading 'Search Records' 2
Add-Text 'Uses Binary Search to find a request ID and handles nonexistent IDs safely.'
Add-Heading 'Algorithm Analysis' 2
Add-Text 'Allows 100 to 10,000-record experiments and displays execution-time cards and a comparison chart.'
Add-Heading 'About Project' 2
Add-Text 'Documents project purpose, technology, and algorithm mapping.'

Add-Heading '13. Database Design'
Add-Heading 'Inventory Table' 2
Add-Table @('Field','Purpose') @(@('id','Primary key'),@('name','Unique resource name'),@('available','Unallocated stock'),@('allocated','Quantity already supplied'),@('unit','Stock unit'),@('updated_at','Last stock update'))
Add-Heading 'Requests Table' 2
Add-Table @('Field','Purpose') @(@('id','Unique request ID'),@('area','Affected area'),@('location','Detailed location'),@('resource','Requested resource'),@('quantity','Required quantity'),@('priority','Urgency 1–100'),@('status','Pending, Partial, or Completed'),@('allocated_quantity','Quantity allocated'),@('notes','Operational details'),@('created_at','Creation timestamp'),@('updated_at','Update timestamp'))
Add-Heading 'Allocations Table' 2
Add-Table @('Field','Purpose') @(@('id','Allocation ID'),@('request_id','Related request'),@('area','Affected area'),@('resource','Supplied resource'),@('requested_quantity','Original quantity'),@('allocated_quantity','Supplied quantity'),@('status','Completed or Partial'),@('created_at','Allocation timestamp'))

Add-Heading '14. Testing and Results'
Add-Text 'The complete Node.js suite passed 7 of 7 tests.'
Add-Table @('Test Area','Verification','Result') @(
 @('Max Heap','Priority extraction order','Pass'),
 @('Merge Sort','Descending priority output','Pass'),
 @('Binary Search','Existing and missing IDs','Pass'),
 @('Dashboard API','Live totals and inventory','Pass'),
 @('Request CRUD','Create, duplicate, update, delete','Pass'),
 @('Search API','Existing and missing lookup','Pass'),
 @('Allocation API','Priority processing and history','Pass'),
 @('Analysis API','1,000-record live measurement','Pass')
)
Add-Heading 'Edge Cases Covered' 2
Add-Bullets @('Duplicate request IDs are rejected','Missing records return a safe response','Invalid quantity and priority values are rejected','Completed requests cannot be allocated twice','A missing inventory resource produces an error','Partial stock creates Partial status','Full stock creates Completed status','Deleting a request removes related allocation-history records')

Add-Heading '15. User Guide'
Add-Bullets @('Open the project terminal','Run npm install','Run npm start','Open http://localhost:3000','Run npm test to execute tests','Create a request and demonstrate duplicate validation','Open Priority Queue to show heap order','Allocate a request and inspect stock and history','Search an existing and nonexistent ID','Run 100, 500, 1,000, 5,000, and 10,000-record experiments')

Add-Heading '16. Viva Questions and Answers'
Add-Table @('Question','Answer') @(
 @('Why did you use a heap?','It keeps the highest-priority request available for logarithmic insertion/removal.'),
 @('What is heap complexity?','Insertion and removal are O(log n); finding the root is O(1).'),
 @('Why merge sort?','It demonstrates divide and conquer and has O(n log n) worst-case time.'),
 @('Why binary search?','Sorted IDs allow each step to eliminate half of the remaining records.'),
 @('Why hashing?','Expected O(1) indexing; collisions remain a theoretical concern.'),
 @('What is partial allocation?','Stock is lower than remaining need, so only available stock is supplied.'),
 @('How are equal priorities handled?','Older-created requests are processed first.'),
 @('How is over-allocation prevented?','The allocation is min(available stock, remaining need).'),
 @('How is data persistent?','SQLite stores requests, inventory, and allocation history on disk.'),
 @('Why from-scratch algorithms?','They directly demonstrate academic algorithm behavior rather than hiding it in library functions.')
)

Add-Heading '17. Conclusion'
Add-Text 'The project successfully integrates operational disaster-relief management with practical algorithm analysis. It provides persistent request and inventory data, priority processing, search, allocation history, and a professional GUI. The Max Heap, Merge Sort, Binary Search, and hash-index implementation provide clear learning outcomes and measurable algorithm behavior.'

Add-Heading '18. References'
Add-Bullets @('Node.js Documentation: https://nodejs.org/docs/','Express Documentation: https://expressjs.com/','better-sqlite3 Project: https://github.com/WiseLibs/better-sqlite3','SQLite Documentation: https://sqlite.org/docs.html','MDN Web Docs: https://developer.mozilla.org/','Course Lecture Materials: Lectures 10–15; exact lecture numbering could not be verified because the lecture ZIP was unavailable.')

$doc.SaveAs2($outFile, 16)
$doc.Close($false)
$word.Quit()
[Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null
[Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
[GC]::Collect()
Write-Output $outFile
