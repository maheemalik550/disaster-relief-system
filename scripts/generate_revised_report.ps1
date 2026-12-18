$ErrorActionPreference = 'Stop'
Get-Process WINWORD -ErrorAction SilentlyContinue | Stop-Process -Force

$project = 'C:\Users\Kamran tech\disaster-relief-system'
$out = Join-Path $project 'report\Laiba_Mushtaq_BAI-23F-062_AOA_Project_Report.docx'

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
$doc = $word.Documents.Add()
$doc.PageSetup.TopMargin = 54
$doc.PageSetup.BottomMargin = 54
$doc.PageSetup.LeftMargin = 54
$doc.PageSetup.RightMargin = 54
$sel = $word.Selection

function Set-Center { $sel.ParagraphFormat.Alignment = 1 }
function Set-Left { $sel.ParagraphFormat.Alignment = 0 }
function Add-Text($text, $style='Normal', $bold=$false, $size=$null) {
    $sel.Style = $style
    $sel.Font.Bold = if ($bold) { -1 } else { 0 }
    if ($size) { $sel.Font.Size = $size }
    $sel.TypeText($text)
    $sel.TypeParagraph()
    $sel.Font.Bold = 0
}
function Add-Heading($text, $level=1) {
    $sel.Style = "Heading $level"
    $sel.TypeText($text)
    $sel.TypeParagraph()
}
function Add-Bullets($items) {
    foreach ($item in $items) {
        $sel.Style = 'List Bullet'
        $sel.TypeText($item)
        $sel.TypeParagraph()
    }
}
function Add-Table($headers, $rows) {
    $table = $doc.Tables.Add($sel.Range, $rows.Count + 1, $headers.Count)
    $table.Style = 'Table Grid'
    $table.Borders.InsideLineStyle = 1
    $table.Borders.OutsideLineStyle = 1
    for ($c=0; $c -lt $headers.Count; $c++) {
        $cell=$table.Cell(1,$c+1)
        $cell.Range.Text=[string]$headers[$c]
        $cell.Range.Bold=-1
        $cell.Range.Font.Color=0xFFFFFF
        $cell.Shading.BackgroundPatternColor=0x183153
    }
    for ($r=0; $r -lt $rows.Count; $r++) {
        for ($c=0; $c -lt $headers.Count; $c++) {
            $table.Cell($r+2,$c+1).Range.Text=[string]$rows[$r][$c]
        }
    }
    $table.Range.InsertParagraphAfter()
}
function Add-Image($file, $caption, $width=520) {
    if (Test-Path $file) {
        $sel.TypeParagraph()
        $shape = $doc.InlineShapes.AddPicture($file, $false, $true, $sel.Range)
        if ($shape.Width -gt $width) {
            $ratio=$width/$shape.Width
            $shape.Width=$width
            $shape.Height=$shape.Height*$ratio
        }
        $sel.TypeParagraph()
        Set-Center
        $sel.Style='Caption'
        $sel.TypeText($caption)
        $sel.TypeParagraph()
        Set-Left
    } else {
        Add-Text("Image unavailable: $caption")
    }
}
function Add-PageBreak { $sel.InsertBreak(7) }

# Cover
Set-Center
Add-Text 'SMIU UNIVERSITY' 'Title' $true 26
Add-Text 'Department of Artificial Intelligence' 'Subtitle' $true 16
Add-Text 'ANALYSIS OF ALGORITHMS PROJECT' 'Normal' $true 20
Add-Text 'Smart Disaster Relief Resource Allocation System' 'Subtitle' $true 18
Add-Text ''
Add-Text 'Name: Laiba Mushtaq' 'Normal' $true 16
Add-Text 'ID: BAI-23F-062' 'Normal' $true 16
Add-Text 'Subject: Analysis of Algorithm' 'Normal' $false 14
Add-Text 'Instructor: Azeem Inam' 'Normal' $false 14
Add-Text 'Semester: 7A' 'Normal' $false 14
Add-Text 'Revised University Submission Report' 'Normal' $true 13
Set-Left
Add-PageBreak

# Header and footer
$header=$doc.Sections.Item(1).Headers.Item(1)
$header.Range.Text='Smart Disaster Relief Resource Allocation System | BAI-23F-062'
$header.Range.Font.Size=9
$header.Range.Font.Name='Aptos'
$header.Range.Font.Color=0x738096
$header.Range.ParagraphFormat.Alignment=2
$footer=$doc.Sections.Item(1).Footers.Item(1)
$footer.Range.Text='Page '
$field=$footer.Range.Fields.Add($footer.Range, -1, 'PAGE', $true)
$footer.Range.InsertAfter('  |  Analysis of Algorithms')
$footer.Range.Font.Size=9
$footer.Range.ParagraphFormat.Alignment=1

Add-Heading 'Abstract'
Add-Text 'This report presents the Smart Disaster Relief Resource Allocation System, an individual Analysis of Algorithms project. The application manages disaster relief requests, inventory, priority processing, resource allocation, request search, and allocation history. The selected algorithms are a Max Heap for priority queue operations, Merge Sort for descending priority-order experiments, and Binary Search for request-ID lookup. Hash indexing is demonstrated with a DJB2-style hash calculation and collision counter, but the project does not implement a complete hash table or collision-resolution structure. The application uses Node.js, Express, SQLite, HTML, CSS, and JavaScript. It was validated with 8 of 8 actual Node.js tests. Lecture 11 is the Merge Sort source, Lecture 14 is the Heap and Priority Queue source, and Lecture 15 is the Hashing source. Lecture 13 covers Binary Search Trees, but Binary Search itself is implemented over a sorted request-ID array rather than a BST.'

Add-Heading 'Table of Contents'
Add-Bullets @('1. Introduction','2. Problem Statement','3. Project Objectives','4. Proposed Solution','5. System Requirements','6. System Architecture','7. Application Workflow','8. Algorithm Selection and Lecture Mapping','9. Algorithm Implementation','10. Theoretical Complexity Analysis','11. Experimental Performance Analysis','12. GUI Features and Screenshots','13. Database Design','14. Testing and Results','15. User Guide','16. Viva Questions and Answers','17. Conclusion','18. References')
Add-PageBreak

Add-Heading '1. Introduction'
Add-Text 'During a disaster, affected areas submit requests for food, water, medicine, blankets, shelter kits, and other supplies. Available inventory is often limited, so requests must be organized according to urgency. This project demonstrates practical algorithmic processing inside a complete resource-management application.'
Add-Text 'The application is a post-disaster coordination system. It does not predict disasters or model future events.'

Add-Heading '2. Problem Statement'
Add-Text 'Manual relief coordination makes it difficult to determine the highest-priority request, avoid duplicate request IDs, locate an existing record, prevent allocation beyond available stock, and maintain accurate allocation history. A reliable system must maintain persistent data and apply consistent allocation rules.'

Add-Heading '3. Project Objectives'
Add-Bullets @('Manage relief requests and affected areas','Maintain food, water, medicine, blankets, and shelter inventory','Process urgent requests using a Max Heap','Sort request data using Merge Sort','Search request IDs using Binary Search','Prevent allocation beyond available inventory','Support complete and partial allocations','Maintain persistent allocation history','Measure actual algorithm execution time','Provide a professional responsive dashboard')

Add-Heading '4. Proposed Solution'
Add-Text 'The application combines an Express REST API, SQLite database, and single-page web interface. Request and inventory operations are exposed through API routes. The algorithm module is independent of the interface, allowing heap, sorting, search, and hash behavior to be tested directly.'

Add-Heading '5. System Requirements'
Add-Heading 'Software Requirements' 2
Add-Bullets @('Windows operating system','Node.js','npm package manager','Modern web browser','SQLite through better-sqlite3','Microsoft Word for report viewing')
Add-Heading 'Technology Stack' 2
Add-Table @('Component','Technology','Purpose') @(
 @('Frontend','HTML, CSS, JavaScript','Dashboard, pages, forms and tables'),
 @('Backend','Node.js, Express','API routes and validation'),
 @('Database','SQLite','Persistent operational records'),
 @('Algorithms','JavaScript modules','Heap, merge sort, binary search and hash-index calculation'),
 @('Testing','Node.js test runner','Unit and HTTP API tests')
)

Add-Heading '6. System Architecture'
Add-Text 'Presentation layer: HTML, CSS, and JavaScript provide navigation, forms, tables, cards, and charts.'
Add-Text 'Application/API layer: Express routes validate input, control allocation, update inventory, and return JSON responses.'
Add-Text 'Data layer: SQLite persists requests, inventory, and allocation records.'
Add-Text 'Algorithm layer: src/algorithms.js contains the MaxHeap, mergeSort, binarySearch, and hashIndex implementations.'
Add-Table @('Module','Responsibility') @(
 @('public/','Dashboard interface, styles, and browser logic'),
 @('src/algorithms.js','From-scratch algorithm implementations'),
 @('src/server.js','Database initialization and REST API'),
 @('tests/','Algorithm and API test coverage'),
 @('report/','Final Word submission report'),
 @('screenshots/','Actual application page captures')
)

Add-Heading '7. Application Workflow'
Add-Bullets @('An operator creates or updates a relief request','The request is stored with ID, area, location, resource, quantity, priority, status, and notes','Pending and partial requests are placed into a Max Heap','The heap extracts the highest-priority request','Available inventory is compared with the remaining requested quantity','Allocation uses allocated = min(available, remaining need)','Inventory and request records are updated in one transaction','The request becomes Completed or Partial','The allocation is stored in allocation history','Binary Search searches an ID-sorted array','The algorithm page runs synthetic experiments on required input sizes')

Add-Heading '8. Algorithm Selection and Lecture Mapping'
Add-Table @('Lecture','Topic','Project Use','Status') @(
 @('Lecture 10','Sorting I: selection, bubble and insertion sort','Binary Search is introduced because sorted data is required','Context only; these sorts are not implemented'),
 @('Lecture 11','Divide and conquer; Merge Sort and Quick Sort','Merge Sort for descending request-priority sorting','Implemented'),
 @('Lecture 12','Heap Sort, Shell Sort, Radix and Bucket Sort','Heap-related sorting context','Heap Sort itself is not implemented'),
 @('Lecture 13','Trees and Binary Search Trees','Search concepts and ordered records','Array Binary Search is implemented; no BST class'),
 @('Lecture 14','Heaps and Priority Queues','Max Heap for urgent request extraction','Implemented'),
 @('Lecture 15','Hashing and Hash Tables','DJB2-style hash-index calculation and collision counting','Only hash calculation/demo; no hash table or collision resolution')
)
Add-Text 'Lecture mapping was verified by extracting and reviewing all six PDF files from lectures.zip.'

Add-Heading '9. Algorithm Implementation'
Add-Heading '9.1 Max Heap' 2
Add-Text 'The MaxHeap class stores request objects in an array. push adds an item at the end and calls bubbleUp. pop removes the root, moves the final item to the root, and calls bubbleDown. The compare method first compares priority. For equal priorities, it compares timestamps so the older request has the greater heap key. This behavior is now covered by a unit test.'
Add-Text 'The heap is used by /api/priority and /api/process-next. It is not used by inventory or dashboard calculations.'

Add-Heading '9.2 Merge Sort' 2
Add-Text 'mergeSort recursively divides the input array at the midpoint. Each half is recursively sorted and merge combines the halves in descending priority order. The implementation also accepts a getter function and is used by /api/analysis/run. It is not currently the ordering source for /api/priority; that endpoint uses the heap.'

Add-Heading '9.3 Binary Search' 2
Add-Text 'binarySearch is an iterative sorted-array search. It checks the middle ID, and removes the left or right half according to lexicographic comparison. The search route first retrieves all requests and sorts them by ID before calling binarySearch. A built-in sort is used only to prepare the sorted input for this search; the binary-search algorithm itself is from scratch.'

Add-Heading '9.4 Hash Index' 2
Add-Text 'hashIndex is a DJB2-style calculation. It processes each request-ID character, updates a numeric hash, and maps the result to a table size with modulo. The analysis endpoint counts duplicate slots using a Set, but it does not store keys in buckets or implement chaining, linear probing, quadratic probing, double hashing, or rehashing. Therefore the project demonstrates hashing concepts but does not claim a complete hash-table lookup implementation.'

Add-Heading '10. Theoretical Complexity Analysis'
Add-Heading '10.1 Max Heap' 2
Add-Table @('Operation','Best','Average','Worst','Auxiliary Space') @(
 @('Push','O(log n)','O(log n)','O(log n)','O(1) per operation'),
 @('Pop','O(log n)','O(log n)','O(log n)','O(1) per operation'),
 @('Peek','O(1)','O(1)','O(1)','O(1)'),
 @('Build incrementally','O(n log n)','O(n log n)','O(n log n)','O(n) heap storage')
)
Add-Text 'Heapify moves one item down a path whose maximum length is the heap height, so the worst-case cost is O(log n). The heap array is O(n) total application data storage. Bubble-up and bubble-down use constant auxiliary working space.'

Add-Heading '10.2 Merge Sort' 2
Add-Table @('Case','Time Complexity','Reason') @(
 @('Best','O(n log n)','It still divides and merges all levels'),
 @('Average','O(n log n)','The merge cost is linear at each level'),
 @('Worst','O(n log n)','The merge cost remains linear')
)
Add-Text 'The recurrence is T(n) = 2T(n/2) + O(n), which gives O(n log n). The implementation creates new left/right arrays and merge output arrays, so auxiliary space is O(n). The total input and output storage is separate from this auxiliary working storage.'

Add-Heading '10.3 Binary Search' 2
Add-Table @('Case','Time Complexity','Reason') @(
 @('Best','O(1)','Target can be the middle item'),
 @('Average','O(log n)','Each step removes about half of the remaining range'),
 @('Worst','O(log n)','The target is absent or on the final interval')
)
Add-Text 'Binary Search is iterative and uses O(1) auxiliary space. Its O(log n) result requires sorted input. In the API, sorting the request array costs O(n log n) before search, so an end-to-end search from unsorted database records can cost O(n log n) preparation plus O(log n) search.'

Add-Heading '10.4 Hash Index' 2
Add-Text 'For an ID of length k, the hash calculation takes O(k) time and O(1) auxiliary space. Mapping to a table slot by modulo is O(1) expected. A complete hash table would require storage O(n); collision chains or probing can change average and worst-case search costs. The implementation does not include those structures.'

Add-Heading '11. Experimental Performance Analysis'
Add-Text 'The benchmark script uses the actual MaxHeap, mergeSort, binarySearch, and hashIndex implementations. It executes 2 warm-up runs followed by 7 measured runs for each input size: 100, 500, 1,000, 5,000, and 10,000. The reported value is the arithmetic mean of 7 runs. Measurements were taken on the current Windows machine using Node.js performance.now(). System load and processor state can affect exact milliseconds.'
Add-Text 'Binary Search is timed on a preconstructed sorted array, so sorting preparation is excluded from the binary-search timing. The report distinguishes this direct search cost from the API end-to-end sorted-input preparation cost.'

Add-Table @('Records','Max Heap (ms)','Merge Sort (ms)','Binary Search (ms)','Hash Index (ms)','Binary Comparisons','Hash Collisions') @(
 @('100','0.3668','0.2114','0.0109','0.0365','7','48'),
 @('500','3.1087','1.2032','0.0080','0.3688','9','87'),
 @('1,000','3.9601','1.2725','0.0073','0.2999','10','324'),
 @('5,000','21.9345','5.7744','0.0087','1.4575','13','2,264'),
 @('10,000','33.4787','10.3842','0.0068','2.4567','14','4,220')
)
Add-Image (Join-Path $project 'screenshots\benchmark_comparison.png') 'Figure 11.1: Mean execution time for Max Heap, Merge Sort, and Hash Index.' 520

Add-Heading '11.1 Comparison of Results'
Add-Text 'The measured Max Heap and Merge Sort costs generally increase as input grows. Merge Sort is slower for 100 records but is substantially faster at 5,000 and 10,000 records than repeatedly pushing and popping an incremental heap. Binary Search remains near 0.01 ms because it is directly timed after the data is already sorted. Hash-index calculation grows as more IDs are processed and the Set counter reports duplicate slots.'
Add-Text 'These timing values are genuine measurements, not projected values. They are useful for relative comparison under the same machine and Node.js environment, but a new run may produce different decimal values.'

Add-Heading '12. GUI Features and Screenshots'
Add-Heading '12.1 Dashboard' 2
Add-Text 'The dashboard displays total requests, pending requests, completed requests, available stock, recent activity, inventory bars, and highest-priority requests.'
Add-Image (Join-Path $project 'screenshots\dashboard.png') 'Figure 12.1: Live application dashboard.' 520

Add-Heading '12.2 Relief Requests' 2
Add-Text 'Relief Requests provides add, edit, delete, filter, and status actions. The form validates quantity and priority; duplicate IDs are rejected.'
Add-Image (Join-Path $project 'screenshots\requests.png') 'Figure 12.2: Relief request management page.' 520

Add-Heading '12.3 Resource Inventory' 2
Add-Text 'Inventory displays available and allocated quantities and allows stock updates.'
Add-Image (Join-Path $project 'screenshots\inventory.png') 'Figure 12.3: Resource inventory page.' 520

Add-Heading '12.4 Priority Queue' 2
Add-Text 'Priority Queue creates a Max Heap from pending requests and displays extraction order.'
Add-Image (Join-Path $project 'screenshots\priority.png') 'Figure 12.4: Priority queue page.' 520

Add-Heading '12.5 Resource Allocation' 2
Add-Text 'The allocation page supports request selection and stock preview. Allocation is capped by available inventory and remaining need.'
Add-Image (Join-Path $project 'screenshots\allocation.png') 'Figure 12.5: Resource allocation page.' 520

Add-Heading '12.6 Allocation History' 2
Add-Text 'Allocation History displays request ID, affected area, resource, quantity, status, and timestamp.'
Add-Image (Join-Path $project 'screenshots\history.png') 'Figure 12.6: Allocation history page.' 520

Add-Heading '12.7 Search Requests' 2
Add-Text 'Search Requests accepts a request ID, retrieves an ID-sorted array, and calls Binary Search.'
Add-Image (Join-Path $project 'screenshots\search.png') 'Figure 12.7: Search requests page.' 520

Add-Heading '12.8 Algorithm Analysis' 2
Add-Text 'The analysis page provides 100, 500, 1,000, 5,000, and 10,000-record experiments and live execution-time cards.'
Add-Image (Join-Path $project 'screenshots\analysis.png') 'Figure 12.8: Algorithm analysis page.' 520

Add-Heading '13. Database Design'
Add-Heading '13.1 Inventory Table' 2
Add-Table @('Field','Purpose') @(@('id','Primary key'),@('name','Unique resource name'),@('available','Unallocated stock'),@('allocated','Quantity supplied'),@('unit','Stock unit'),@('updated_at','Last update'))
Add-Heading '13.2 Requests Table' 2
Add-Table @('Field','Purpose') @(@('id','Unique request ID'),@('area','Affected area'),@('location','Detailed location'),@('resource','Requested resource'),@('quantity','Required quantity'),@('priority','Urgency score 1–100'),@('status','Pending, Partial or Completed'),@('allocated_quantity','Quantity allocated'),@('notes','Operational details'),@('created_at','Creation timestamp'),@('updated_at','Update timestamp'))
Add-Heading '13.3 Allocations Table' 2
Add-Table @('Field','Purpose') @(@('id','Allocation record ID'),@('request_id','Related request'),@('area','Affected area'),@('resource','Supplied resource'),@('requested_quantity','Original quantity'),@('allocated_quantity','Quantity supplied'),@('status','Completed or Partial'),@('created_at','Allocation timestamp'))

Add-Heading '14. Testing and Results'
Add-Text 'The project was tested using Node.js unit tests and HTTP API smoke tests. The final suite contains 8 tests and all 8 pass.'
Add-Table @('Test Area','Tested Behavior','Result') @(
 @('Max Heap','Highest-priority extraction','Pass'),
 @('Equal-priority Heap','Older request is extracted first','Pass'),
 @('Merge Sort','Descending priority order','Pass'),
 @('Binary Search','Existing and missing IDs','Pass'),
 @('Dashboard API','Live totals and inventory','Pass'),
 @('Request CRUD','Create, duplicate, update and delete','Pass'),
 @('Allocation and Priority API','Heap processing and history','Pass'),
 @('Analysis API','1,000-record live result','Pass')
)
Add-Heading '14.1 Edge Cases' 2
Add-Bullets @('Duplicate request IDs are rejected','Missing records return a safe false search result','Invalid quantity and priority values are rejected','Completed requests cannot be allocated twice','A missing resource produces a clear error','Partial stock creates Partial status','Full stock creates Completed status','Deleting a request removes related allocation history')

Add-Heading '15. User Guide'
Add-Bullets @('Open a terminal in the project folder','Run npm install','Run npm start','Open http://localhost:3000','Run npm test','Add a valid relief request','Try the same ID twice to demonstrate duplicate validation','Open Priority Queue and Process Highest','Allocate a request and inspect stock','Open Search Requests and try REQ-1001 and REQ-9999','Run 100, 500, 1,000, 5,000 and 10,000-record experiments')

Add-Heading '16. Viva Questions and Answers'
Add-Table @('Question','Answer') @(
 @('Why use a heap?','It provides logarithmic insert and extraction for urgent request priority.'),
 @('Is this a heap sort implementation?','No. The project implements an array-based priority heap, not heap sort.'),
 @('What is heap complexity?','Push and pop are O(log n); peek is O(1).'),
 @('Why merge sort?','It demonstrates divide and conquer and guaranteed O(n log n) sorting.'),
 @('Where is merge sort used?','It is used in the algorithm analysis endpoint synthetic sorting experiment.'),
 @('Why binary search?','Request IDs are lexicographically sorted before search.'),
 @('What is binary-search complexity?','O(1) best, O(log n) average and worst.'),
 @('Is a BST implemented?','No. The lecture BST concept is discussed, but application search is array-based Binary Search.'),
 @('How does hashing work?','A hash value is calculated and modulo maps it to a table slot.'),
 @('Is there a hash table?','No complete hash table or collision-resolution structure is implemented.'),
 @('What is partial allocation?','Stock is lower than remaining need, so only available stock is supplied.'),
 @('How is over-allocation prevented?','allocated = min(available stock, remaining need).'),
 @('How are equal priorities handled?','The corrected comparator gives older timestamps priority.'),
 @('How is data persistent?','SQLite stores operational data on disk.'),
 @('Which lecture covers merge sort?','Lecture 11.'),
 @('Which lecture covers heaps and priority queues?','Lecture 14.'),
 @('Which lecture covers hashing?','Lecture 15.')
)

Add-Heading '17. Conclusion'
Add-Text 'The revised project report now distinguishes implemented algorithms from related lecture concepts, accurately documents auxiliary and total storage, and explains sorting-preparation cost for Binary Search. It includes measured benchmark results from the actual source code and real application screenshots. The project provides persistent relief-resource management, a priority heap, sorting and search demonstrations, and a professional GUI.'

Add-Heading '18. References'
Add-Bullets @('Course lectures: Lecture 10 Sorting I, Lecture 11 Sorting II, Lecture 12 Sorting III, Lecture 13 Trees and Binary Search Trees, Lecture 14 Heaps and Priority Queues, Lecture 15 Hashing','Node.js Documentation: https://nodejs.org/docs/','Express Documentation: https://expressjs.com/','better-sqlite3: https://github.com/WiseLibs/better-sqlite3','SQLite Documentation: https://sqlite.org/docs.html','MDN Web Docs: https://developer.mozilla.org/')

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
