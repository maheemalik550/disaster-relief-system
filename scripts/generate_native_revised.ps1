$ErrorActionPreference='Stop'
Get-Process WINWORD -ErrorAction SilentlyContinue | Stop-Process -Force
$out='C:\Users\Kamran tech\disaster-relief-system\report\Laiba_Mushtaq_BAI-23F-062_AOA_Project_Report.docx'
$project='C:\Users\Kamran tech\disaster-relief-system'
$word=New-Object -ComObject Word.Application
$word.Visible=$false
$word.DisplayAlerts=0
$doc=$word.Documents.Add()
$doc.PageSetup.TopMargin=54
$doc.PageSetup.BottomMargin=54
$doc.PageSetup.LeftMargin=54
$doc.PageSetup.RightMargin=54
$sel=$word.Selection

function AddText($text,$style='Normal',$bold=$false,$size=$null,$align=$null){
 $sel.Style=$style
 $sel.Font.Bold=if($bold){-1}else{0}
 if($size){$sel.Font.Size=$size}
 if($null -ne $align){$sel.ParagraphFormat.Alignment=$align}
 $sel.TypeText($text)
 $sel.TypeParagraph()
 $sel.Font.Bold=0
}
function AddHeading($text,$level=1){$sel.Style="Heading $level";$sel.TypeText($text);$sel.TypeParagraph()}
function AddBullets($items){foreach($item in $items){$sel.Style='List Bullet';$sel.TypeText($item);$sel.TypeParagraph()}}
function AddPageBreak{$sel.InsertBreak(7)}
function AddTable($headers,$rows){
 $cols=$headers.Count
 $table=$doc.Tables.Add($sel.Range,$rows.Count+1,$cols)
 $table.Style='Table Grid'
 for($c=0;$c -lt $cols;$c++){ $cell=$table.Cell(1,$c+1); $cell.Range.Text=$headers[$c]; $cell.Range.Bold=-1; $cell.Range.Font.Color=0xFFFFFF; $cell.Shading.BackgroundPatternColor=0x183153 }
 for($r=0;$r -lt $rows.Count;$r++){for($c=0;$c -lt $cols;$c++){ $table.Cell($r+2,$c+1).Range.Text=[string]$rows[$r][$c] }}
 $table.Range.InsertParagraphAfter()
}
function AddImage($file,$caption){
 if(Test-Path $file){
  $shape=$doc.InlineShapes.AddPicture($file,$false,$true,$sel.Range)
  if($shape.Width -gt 520){$ratio=520/$shape.Width;$shape.Width=520;$shape.Height=$shape.Height*$ratio}
  $sel.ParagraphFormat.Alignment=1;$sel.Style='Caption';$sel.TypeText($caption);$sel.TypeParagraph();$sel.ParagraphFormat.Alignment=0
 }else{AddText("Image unavailable: $caption")}
}

# Cover
$sel.ParagraphFormat.Alignment=1
AddText 'SMIU UNIVERSITY' 'Title' $true 26
AddText 'Department of Artificial Intelligence' 'Subtitle' $true 16
AddText 'ANALYSIS OF ALGORITHMS PROJECT' 'Normal' $true 20
AddText 'Smart Disaster Relief Resource Allocation System' 'Subtitle' $true 18
AddText ''
AddText 'Name: Laiba Mushtaq' 'Normal' $true 16
AddText 'ID: BAI-23F-062' 'Normal' $true 16
AddText 'Subject: Analysis of Algorithm'
AddText 'Instructor: Azeem Inam'
AddText 'Semester: 7A'
AddText 'Revised University Submission Report' 'Normal' $true 13
$sel.ParagraphFormat.Alignment=0
AddPageBreak

$header=$doc.Sections.Item(1).Headers.Item(1);$header.Range.Text='Smart Relief Resource System | BAI-23F-062';$header.Range.Font.Size=9;$header.Range.ParagraphFormat.Alignment=2
$footer=$doc.Sections.Item(1).Footers.Item(1);$footer.Range.Text='Page ';$footer.Range.Fields.Add($footer.Range,-1,'PAGE',$true);$footer.Range.InsertAfter('  |  Analysis of Algorithms');$footer.Range.Font.Size=9;$footer.Range.ParagraphFormat.Alignment=1

AddHeading 'Abstract'
AddText 'This report presents the Smart Disaster Relief Resource Allocation System, an individual Analysis of Algorithms project. The system manages relief requests, inventory, priority processing, resource allocation, request search, and allocation history. The selected algorithms are a Max Heap for priority queue operations, Merge Sort for descending priority sorting experiments, and Binary Search for request-ID lookup. Hash indexing is demonstrated with a DJB2-style hash calculation and collision counter, but the project does not implement a complete hash table or collision resolution. The application uses Node.js, Express, SQLite, HTML, CSS, and JavaScript. It was validated with 8 of 8 actual tests.'
AddHeading 'Table of Contents'
AddBullets @('1. Introduction','2. Problem Statement','3. Objectives','4. Proposed Solution','5. System Requirements','6. Architecture','7. Workflow','8. Lecture Mapping','9. Implementation','10. Theoretical Complexity','11. Experimental Results','12. GUI Screenshots','13. Database','14. Testing','15. User Guide','16. Viva','17. Conclusion','18. References')
AddPageBreak

AddHeading '1. Introduction'
AddText 'Affected areas submit requests for food, water, medicine, blankets, shelter kits, and other supplies. Because inventory is limited, requests must be organized by urgency. This project demonstrates practical algorithmic processing inside a resource-management application. It is a post-disaster coordination system, not a disaster-prediction system.'
AddHeading '2. Problem Statement'
AddText 'Manual relief coordination makes it difficult to determine the highest-priority request, prevent duplicate IDs, search records, avoid over-allocation, and maintain accurate distribution history.'
AddHeading '3. Project Objectives'
AddBullets @('Manage relief requests and affected areas','Maintain inventory','Process urgent requests using a Max Heap','Sort request data using Merge Sort','Search request IDs using Binary Search','Prevent allocation beyond available stock','Support complete and partial allocations','Maintain allocation history','Measure actual execution time','Provide a professional dashboard')
AddHeading '4. Proposed Solution'
AddText 'The application combines an Express REST API, SQLite database, and single-page web interface. Algorithm code is separate in src/algorithms.js. This allows heap, sorting, search, and hash behavior to be tested independently.'

AddHeading '5. System Requirements'
AddHeading 'Software' 2
AddBullets @('Windows operating system','Node.js','npm','Modern web browser','SQLite through better-sqlite3','Microsoft Word')
AddHeading 'Technology Stack' 2
AddTable @('Component','Technology','Purpose') @(,@('Frontend','HTML, CSS, JavaScript','Dashboard and controls'),@('Backend','Node.js, Express','API and validation'),@('Database','SQLite','Persistent records'),@('Algorithms','JavaScript','Heap, sort, search and hash-index calculation'),@('Testing','Node.js test runner','Unit and HTTP tests'))

AddHeading '6. System Architecture'
AddText 'Presentation layer: HTML, CSS, and JavaScript provide navigation, forms, tables, cards, and charts.'
AddText 'Application/API layer: Express validates input, allocates stock, and returns JSON responses.'
AddText 'Data layer: SQLite persists requests, inventory, and allocation history.'
AddText 'Algorithm layer: src/algorithms.js contains the heap, merge sort, binary search, and hash-index functions.'

AddHeading '7. Application Workflow'
AddBullets @('Create or update a relief request','Store ID, area, location, resource, quantity, priority, status, and notes','Place pending requests into a Max Heap','Extract the highest-priority request','Compare remaining need with available inventory','Allocate min(available stock, remaining need)','Update stock and request status','Store the allocation record','Search IDs using Binary Search','Run synthetic algorithm experiments')

AddHeading '8. Algorithm Selection and Lecture Mapping'
AddTable @('Lecture','Topic','Project Use','Status') @(,@('10','Sorting I','Sorted-data context','Simple sorts not implemented'),@('11','Divide and Conquer','Merge Sort','Implemented'),@('12','Advanced Sorting','Heap sort context','Heap Sort not implemented'),@('13','Trees and BST','Search context','Array Binary Search only'),@('14','Heaps and Priority Queues','Max Heap','Implemented'),@('15','Hashing','Hash-index calculation','Demo only; no complete hash table'))
AddText 'Exact mappings were verified from the uploaded Lecture 10–15 PDF archive.'

AddHeading '9. Algorithm Implementation'
AddHeading '9.1 Max Heap' 2
AddText 'The MaxHeap stores request objects in an array. push moves an item upward, while pop removes the root and moves the last item down. Priority is compared first. For equal priorities, the corrected comparator gives older requests priority.'
AddText 'The heap is used by /api/priority and /api/process-next.'
AddHeading '9.2 Merge Sort' 2
AddText 'Merge sort divides the array into halves, recursively sorts each half, and merges in descending priority order. It is used in /api/analysis/run. It is not used by /api/priority, which uses the heap.'
AddHeading '9.3 Binary Search' 2
AddText 'Binary Search is iterative. The search route sorts request IDs, then binarySearch examines the middle ID and eliminates half the remaining interval. Sorting preparation is O(n log n), while direct binary-search execution is O(log n).'
AddHeading '9.4 Hash Index' 2
AddText 'hashIndex calculates a DJB2-style hash and maps it to a table slot with modulo. The analysis endpoint counts duplicate slots with a Set. It does not implement chaining or open addressing, so it is an hash-index demonstration rather than a complete hash table.'

AddHeading '10. Theoretical Complexity Analysis'
AddHeading '10.1 Max Heap' 2
AddTable @('Operation','Best','Average','Worst','Auxiliary') @(,@('Push','O(log n)','O(log n)','O(log n)','O(1)'),@('Pop','O(log n)','O(log n)','O(log n)','O(1)'),@('Peek','O(1)','O(1)','O(1)','O(1)'))
AddText 'The heap array stores O(n) data. Bubble-up and bubble-down use constant auxiliary working space.'
AddHeading '10.2 Merge Sort' 2
AddTable @('Case','Time','Reason') @(,@('Best','O(n log n)','Divide and merge every level'),@('Average','O(n log n)','Linear merge per level'),@('Worst','O(n log n)','Same merge structure'))
AddText 'Recurrence: T(n)=2T(n/2)+O(n), therefore O(n log n). Auxiliary space is O(n); recursion also uses O(log n) stack space.'
AddHeading '10.3 Binary Search' 2
AddTable @('Case','Time','Reason') @(,@('Best','O(1)','Middle item is target'),@('Average','O(log n)','Half eliminated per step'),@('Worst','O(log n)','Target absent or final interval'))
AddText 'Binary Search uses O(1) iterative auxiliary space, but unsorted database records require an O(n log n) sort before search.'
AddHeading '10.4 Hash Index' 2
AddText 'For ID length k, hash calculation is O(k) and auxiliary space is O(1). A complete table is O(n) storage. Collision resolution would determine lookup behavior.'

AddHeading '11. Experimental Performance Analysis'
AddText 'The benchmark script used the actual implementations. It ran 2 warm-up runs and 7 measured runs at 100, 500, 1,000, 5,000, and 10,000 records. Reported values are arithmetic means measured with Node.js performance.now().'
AddTable @('Records','Heap ms','Merge ms','Binary ms','Hash ms','Comparisons','Collisions') @(,@('100','0.3668','0.2114','0.0109','0.0365','7','48'),@('500','3.1087','1.2032','0.0080','0.3688','9','87'),@('1,000','3.9601','1.2725','0.0073','0.2999','10','324'),@('5,000','21.9345','5.7744','0.0087','1.4575','13','2264'),@('10,000','33.4787','10.3842','0.0068','2.4567','14','4220'))
AddImage (Join-Path $project 'screenshots\benchmark_comparison.png') 'Figure 11.1: Benchmark comparison graph.'
AddText 'Binary Search was measured after constructing sorted input, so sorting preparation was excluded. Hash collision values are measured duplicate slots. Exact timings vary with machine load.'

AddHeading '12. GUI Features and Screenshots'
AddHeading '12.1 Dashboard' 2;AddText 'Displays totals, pending and completed requests, available stock, recent activity, inventory bars, and priority requests.';AddImage (Join-Path $project 'screenshots\dashboard.png') 'Figure 12.1: Dashboard.'
AddHeading '12.2 Relief Requests' 2;AddText 'Supports add, edit, delete, filter, and validation.';AddImage (Join-Path $project 'screenshots\requests.png') 'Figure 12.2: Relief Requests.'
AddHeading '12.3 Resource Inventory' 2;AddText 'Displays available and allocated quantities and allows stock updates.';AddImage (Join-Path $project 'screenshots\inventory.png') 'Figure 12.3: Inventory.'
AddHeading '12.4 Priority Queue' 2;AddText 'Creates a Max Heap and displays urgent processing order.';AddImage (Join-Path $project 'screenshots\priority.png') 'Figure 12.4: Priority Queue.'
AddHeading '12.5 Resource Allocation' 2;AddText 'Supports request selection and capped partial or complete allocation.';AddImage (Join-Path $project 'screenshots\allocation.png') 'Figure 12.5: Allocation.'
AddHeading '12.6 Allocation History' 2;AddText 'Displays request, area, resource, quantity, status, and timestamp.';AddImage (Join-Path $project 'screenshots\history.png') 'Figure 12.6: Allocation History.'
AddHeading '12.7 Search Requests' 2;AddText 'Accepts a request ID and calls array Binary Search.';AddImage (Join-Path $project 'screenshots\search.png') 'Figure 12.7: Search Requests.'
AddHeading '12.8 Algorithm Analysis' 2;AddText 'Provides 100 to 10,000-record experiments and live execution cards.';AddImage (Join-Path $project 'screenshots\analysis.png') 'Figure 12.8: Algorithm Analysis.'

AddHeading '13. Database Design'
AddHeading '13.1 Inventory' 2;AddTable @('Field','Purpose') @(,@('id','Primary key'),@('name','Unique resource'),@('available','Unallocated stock'),@('allocated','Supplied stock'),@('unit','Stock unit'),@('updated_at','Update timestamp'))
AddHeading '13.2 Requests' 2;AddTable @('Field','Purpose') @(,@('id','Unique request ID'),@('area','Affected area'),@('location','Detailed location'),@('resource','Requested resource'),@('quantity','Required quantity'),@('priority','Urgency 1–100'),@('status','Pending, Partial or Completed'),@('allocated_quantity','Quantity allocated'),@('notes','Operational details'),@('created_at','Creation timestamp'),@('updated_at','Update timestamp'))
AddHeading '13.3 Allocations' 2;AddTable @('Field','Purpose') @(,@('id','Allocation ID'),@('request_id','Related request'),@('area','Affected area'),@('resource','Supplied resource'),@('requested_quantity','Original quantity'),@('allocated_quantity','Supplied quantity'),@('status','Completed or Partial'),@('created_at','Timestamp'))

AddHeading '14. Testing and Results'
AddText 'The final suite contains 8 tests and all 8 pass.'
AddTable @('Test','Behavior','Result') @(,@('Max Heap','Highest-priority extraction','Pass'),@('Equal priority','Older request first','Pass'),@('Merge Sort','Descending priority','Pass'),@('Binary Search','Existing/missing IDs','Pass'),@('Dashboard API','Live totals','Pass'),@('Request CRUD','Create/update/delete','Pass'),@('Allocation API','Priority and history','Pass'),@('Analysis API','1,000-record measurement','Pass'))
AddHeading '14.1 Edge Cases' 2
AddBullets @('Duplicate IDs rejected','Missing records return safe response','Invalid quantity and priority rejected','Completed requests cannot allocate twice','Missing inventory produces an error','Partial stock becomes Partial','Full stock becomes Completed','Deleting request removes related history')

AddHeading '15. User Guide'
AddBullets @('Open the project terminal','Run npm install','Run npm start','Open http://localhost:3000','Run npm test','Create valid requests','Test duplicate ID','Open Priority Queue','Allocate a request','Test search with REQ-1001 and REQ-9999','Run 100 to 10,000-record experiments')

AddHeading '16. Viva Questions and Answers'
AddTable @('Question','Answer') @(,@('Why use a heap?','Logarithmic insert and extraction for priority.'),@('Is this heap sort?','No. It is an array-based priority heap.'),@('Why merge sort?','Divide and conquer with O(n log n).'),@('Why binary search?','Sorted IDs allow logarithmic lookup.'),@('Is a BST implemented?','No. Search uses an array.'),@('How does hashing work?','Hash ID characters and modulo into a slot.'),@('Is a hash table complete?','No; collision resolution is not implemented.'),@('What is partial allocation?','Available stock is lower than remaining need.'),@('How is over-allocation prevented?','allocated=min(available,remaining need).'),@('How are equal priorities handled?','Older request is extracted first.'),@('How is data persistent?','SQLite stores it on disk.'),@('Lecture for Merge Sort?','Lecture 11.'),@('Lecture for Heaps?','Lecture 14.'),@('Lecture for Hashing?','Lecture 15.') )

AddHeading '17. Conclusion'
AddText 'The revised report distinguishes implemented algorithms from related lecture concepts, accurately documents auxiliary and total storage, and explains sorting preparation for Binary Search. It includes measured benchmark results and actual application screenshots. The project provides persistent relief-resource management, priority processing, sorting and search demonstrations, and a professional GUI.'
AddHeading '18. References'
AddBullets @('Lecture 10: Sorting I','Lecture 11: Sorting II','Lecture 12: Sorting III','Lecture 13: Trees and BST','Lecture 14: Heaps and Priority Queues','Lecture 15: Hashing','Node.js Documentation: https://nodejs.org/docs/','Express Documentation: https://expressjs.com/','better-sqlite3: https://github.com/WiseLibs/better-sqlite3','SQLite Documentation: https://sqlite.org/docs.html','MDN Web Docs: https://developer.mozilla.org/')

try{$doc.SaveAs2($out,16)}finally{$doc.Close($false);$word.Quit();[Runtime.InteropServices.Marshal]::ReleaseComObject($doc)|Out-Null;[Runtime.InteropServices.Marshal]::ReleaseComObject($word)|Out-Null;[GC]::Collect()}
Write-Output $out
