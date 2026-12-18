$ErrorActionPreference = 'Stop'
Get-Process WINWORD -ErrorAction SilentlyContinue | Stop-Process -Force
$file = 'C:\Users\Kamran tech\disaster-relief-system\report\Laiba_Mushtaq_BAI-23F-062_AOA_Project_Report.docx'
$temp = 'C:\Users\Kamran tech\disaster-relief-system\report\Laiba_Mushtaq_BAI-23F-062_AOA_Project_Report_Repaired.docx'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    $doc = $word.Documents.Open($file, $false, $true, $false, '', '', $true)
    $doc.SaveAs2($temp, 16)
    $doc.Close($false)
    Write-Output $temp
} finally {
    $word.Quit()
    [Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    [GC]::Collect()
}
