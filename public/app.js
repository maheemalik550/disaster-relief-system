const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

let state = { dashboard: null, requests: [], inventory: [], priority: [], allocations: [], selectedRequest: null };

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
}

async function api(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

function showToast(message) {
  const toast = $('#toast');
  $('span', toast).textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

async function loadDashboard() {
  state.dashboard = await api('/api/dashboard');
  const data = state.dashboard;
  $('#totalRequests').textContent = data.totalRequests;
  $('#pendingRequests').textContent = data.pendingRequests;
  $('#completedRequests').textContent = data.completedRequests;
  $('#availableResources').textContent = data.availableResources.toLocaleString();
  $('#navPending').textContent = data.pendingRequests;
  $('#updatedTime').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const maxAvailable = Math.max(...data.inventory.map((item) => item.available), 1);
  $('#inventoryChart').innerHTML = data.inventory.map((item) => `
    <div class="bar-row">
      <label>${escapeHtml(item.name)}</label>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(item.available / maxAvailable * 100)}%;background:${item.available < 150 ? '#cb5353' : item.available < 500 ? '#c78621' : '#4d75ba'}"></div></div>
      <strong>${item.available.toLocaleString()} ${escapeHtml(item.unit)}</strong>
    </div>`).join('');

  $('#recentActivity').innerHTML = data.recentRequests.length ? data.recentRequests.map((item) => `
    <div class="activity-item"><div class="activity-dot"><i data-lucide="clipboard-plus"></i></div><div><strong>${escapeHtml(item.id)} · ${escapeHtml(item.area)}</strong><span>${escapeHtml(item.resource)} · ${item.quantity} units · ${escapeHtml(item.status)}</span></div></div>`).join('') : '<div class="no-data">No recent activity</div>';

  state.requests = await api('/api/requests');
  const urgent = [...state.requests].filter((item) => item.status !== 'Completed').sort((a, b) => b.priority - a.priority || a.created_at.localeCompare(b.created_at)).slice(0, 6);
  $('#urgentTable').innerHTML = urgent.length ? urgent.map((item) => requestRow(item, false)).join('') : '<tr><td colspan="7" class="no-data">No pending requests</td></tr>';
  refreshIcons();
}

function statusClass(status) { return status.toLowerCase(); }

function requestRow(item, includeActions = true) {
  return `<tr>
    <td><span class="request-id">${escapeHtml(item.id)}</span></td>
    <td><strong>${escapeHtml(item.area)}</strong><br><small>${escapeHtml(item.location)}</small></td>
    <td>${escapeHtml(item.resource)}</td>
    <td>${item.quantity.toLocaleString()}<small> / ${item.allocated_quantity.toLocaleString()} allocated</small></td>
    <td><span class="priority-badge ${item.priority >= 85 ? 'high' : ''}">${item.priority}</span></td>
    <td><span class="status-badge ${statusClass(item.status)}">${escapeHtml(item.status)}</span></td>
    ${includeActions ? `<td><div class="row-actions"><button class="icon-btn" title="Edit" data-edit-request="${escapeHtml(item.id)}"><i data-lucide="pencil"></i></button><button class="icon-btn" title="Delete" data-delete-request="${escapeHtml(item.id)}"><i data-lucide="trash-2"></i></button></div></td>` : '<td></td>'}
  </tr>`;
}

async function loadRequests() {
  state.requests = await api('/api/requests');
  renderRequests();
}

function renderRequests() {
  const term = $('#requestFilter').value.toLowerCase();
  const status = $('#statusFilter').value;
  const filtered = state.requests.filter((item) => (!status || item.status === status) && (`${item.id} ${item.area} ${item.resource} ${item.location}`).toLowerCase().includes(term));
  $('#requestsTable').innerHTML = filtered.length ? filtered.map((item) => requestRow(item, true)).join('') : '<tr><td colspan="7" class="no-data">No matching requests</td></tr>';
  refreshIcons();
}

async function loadInventory() {
  state.inventory = await api('/api/inventory');
  $('#inventoryCards').innerHTML = state.inventory.map((item) => `
    <article class="inventory-card">
      <div class="inventory-card-top"><div><h3>${escapeHtml(item.name)}</h3><small>Updated ${escapeHtml(item.updated_at?.slice(0, 10) || 'today')}</small></div><div class="inventory-card-icon"><i data-lucide="package"></i></div></div>
      <div class="inventory-metrics"><div><strong>${item.available.toLocaleString()}</strong><span>Available ${escapeHtml(item.unit)}</span></div><div><strong>${item.allocated.toLocaleString()}</strong><span>Allocated ${escapeHtml(item.unit)}</span></div></div>
      <div class="inventory-card-footer"><button class="text-btn" data-edit-inventory="${item.id}"><i data-lucide="pencil"></i> Update stock</button></div>
    </article>`).join('');
  refreshIcons();
}

async function loadPriority() {
  state.priority = await api('/api/priority');
  $('#priorityQueue').innerHTML = state.priority.length ? state.priority.map((item, index) => `
    <div class="queue-row"><div class="queue-rank">${index + 1}</div><div class="queue-info"><strong>${escapeHtml(item.id)} · ${escapeHtml(item.area)}</strong><span>${escapeHtml(item.location)} · ${escapeHtml(item.resource)}</span></div><div class="queue-resource"><span class="priority-badge ${item.priority >= 85 ? 'high' : ''}">Priority ${item.priority}</span></div><div class="queue-quantity">${item.quantity - item.allocated_quantity} needed</div><span class="status-badge ${statusClass(item.status)}">${escapeHtml(item.status)}</span></div>`).join('') : '<div class="no-data">The priority queue is empty.</div>';
}

async function loadAllocation() {
  state.requests = await api('/api/requests');
  const selectable = state.requests.filter((item) => item.status !== 'Completed');
  $('#allocationList').innerHTML = selectable.length ? selectable.map((item) => `
    <button class="allocation-item ${state.selectedRequest === item.id ? 'selected' : ''}" data-select-request="${escapeHtml(item.id)}"><div><strong>${escapeHtml(item.id)} · ${escapeHtml(item.area)}</strong><span>${escapeHtml(item.resource)} · ${item.quantity - item.allocated_quantity} remaining</span></div><span class="priority-badge ${item.priority >= 85 ? 'high' : ''}">${item.priority}</span></button>`).join('') : '<div class="no-data">No pending requests.</div>';
  if (state.selectedRequest) showAllocationPreview(state.requests.find((item) => item.id === state.selectedRequest));
}

async function showAllocationPreview(item) {
  if (!item) return;
  state.selectedRequest = item.id;
  const inventory = await api('/api/inventory');
  const stock = inventory.find((resource) => resource.name === item.resource);
  const remaining = item.quantity - item.allocated_quantity;
  const available = stock?.available || 0;
  const allocation = Math.min(available, remaining);
  $('#allocationPreview').innerHTML = `<div class="allocation-preview-body"><div class="preview-main"><div class="activity-dot"><i data-lucide="siren"></i></div><div><strong>${escapeHtml(item.area)}</strong><span>${escapeHtml(item.id)} · ${escapeHtml(item.location)}</span></div></div><div class="preview-grid"><div><span>Resource</span><strong>${escapeHtml(item.resource)}</strong></div><div><span>Stock available</span><strong>${available}</strong></div><div><span>Required remaining</span><strong>${remaining}</strong></div><div><span>Can allocate</span><strong>${allocation}</strong></div></div><div class="preview-actions"><button class="secondary-btn" data-go="priority">View Queue</button><button class="primary-btn" id="allocateSelectedBtn" ${allocation === 0 ? 'disabled' : ''}><i data-lucide="truck"></i> Allocate ${allocation}</button></div></div>`;
  refreshIcons();
}

async function loadHistory() {
  const allocations = await api('/api/allocations');
  $('#historyTable').innerHTML = allocations.length ? allocations.map((item) => `<tr><td>#${item.id}</td><td><span class="request-id">${escapeHtml(item.request_id)}</span></td><td>${escapeHtml(item.area)}</td><td>${escapeHtml(item.resource)}</td><td>${item.allocated_quantity.toLocaleString()}</td><td><span class="status-badge ${statusClass(item.status)}">${escapeHtml(item.status)}</span></td><td>${escapeHtml(item.created_at?.replace('T', ' ').slice(0, 16))}</td></tr>`).join('') : '<tr><td colspan="7" class="no-data">No allocation history.</td></tr>';
}

async function refreshAll() {
  await Promise.all([loadDashboard(), loadRequests(), loadInventory(), loadPriority(), loadAllocation(), loadHistory()]);
}

function openPage(page) {
  $$('.page').forEach((section) => section.classList.remove('active'));
  $$('.nav-item').forEach((item) => item.classList.remove('active'));
  const titles = { dashboard: ['Operations / Overview', 'Emergency Dashboard'], requests: ['Relief Operations / Requests', 'Relief Requests'], inventory: ['Supply Control / Inventory', 'Resource Inventory'], priority: ['Algorithm / Priority Queue', 'Priority Queue'], allocation: ['Supply Control / Allocation', 'Resource Allocation'], history: ['Operations / History', 'Allocation History'], search: ['Records / Search', 'Search Requests'], analysis: ['Academic Module / Analysis', 'Algorithm Analysis'], about: ['Project / About', 'About Project'] };
  $(`#${page}Page`)?.classList.add('active');
  $(`.nav-item[data-page="${page}"]`)?.classList.add('active');
  $('#breadcrumb').textContent = titles[page][0];
  $('#pageTitle').textContent = titles[page][1];
  $('#sidebar').classList.remove('open');
  if (page === 'dashboard') loadDashboard().catch(showApiError);
  if (page === 'requests') loadRequests().catch(showApiError);
  if (page === 'inventory') loadInventory().catch(showApiError);
  if (page === 'priority') loadPriority().catch(showApiError);
  if (page === 'allocation') loadAllocation().catch(showApiError);
  if (page === 'history') loadHistory().catch(showApiError);
  if (page === 'analysis') runExperiment();
}

function showApiError(error) { showToast(error.message); }

function openRequestModal(item = null) {
  $('#requestEditId').value = item?.id || '';
  $('#requestModalTitle').textContent = item ? 'Update relief request' : 'Create relief request';
  $('#requestId').value = item?.id || `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
  $('#requestId').disabled = Boolean(item);
  $('#requestArea').value = item?.area || '';
  $('#requestLocation').value = item?.location || '';
  $('#requestResource').value = item?.resource || 'Food';
  $('#requestQuantity').value = item?.quantity || '';
  $('#requestPriority').value = item?.priority || '';
  $('#requestNotes').value = item?.notes || '';
  $('#requestModal').classList.add('open');
}

function openInventoryModal(item = null) {
  $('#inventoryEditId').value = item?.id || '';
  $('#inventoryModalTitle').textContent = item ? 'Update resource stock' : 'Add resource';
  $('#inventoryName').value = item?.name || '';
  $('#inventoryName').disabled = Boolean(item);
  $('#inventoryAvailable').value = item?.available || '';
  $('#inventoryUnit').value = item?.unit || 'units';
  $('#inventoryModal').classList.add('open');
}

async function runExperiment() {
  const size = Number($('#experimentSize').value);
  const data = await api('/api/analysis/run', { method: 'POST', body: JSON.stringify({ size }) });
  $('#analysisCards').innerHTML = data.results.map((item) => `<article class="analysis-card"><div class="analysis-card-head"><h3>${escapeHtml(item.name)}</h3><small>${escapeHtml(item.complexity)}</small></div><strong>${item.timeMs.toFixed(item.timeMs < 1 ? 3 : 2)} ms</strong><span>${escapeHtml(item.operation)}</span><span>${item.comparisons.toLocaleString()} collisions/operations</span></article>`).join('');
  drawPerformanceChart(data.results);
}

function drawPerformanceChart(results) {
  const canvas = $('#performanceChart');
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = 260 * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, rect.width, 260);
  const values = results.map((item) => item.timeMs);
  const max = Math.max(...values, 0.001);
  const chartWidth = rect.width - 50;
  const barWidth = Math.min(72, chartWidth / results.length - 18);
  const colors = ['#183153', '#2d63d4', '#16856b', '#c78621'];
  ctx.font = '11px DM Sans';
  ctx.textAlign = 'center';
  results.forEach((item, index) => {
    const x = 35 + index * (chartWidth / results.length) + ((chartWidth / results.length) - barWidth) / 2;
    const height = Math.max(4, item.timeMs / max * 190);
    ctx.fillStyle = colors[index];
    ctx.fillRect(x, 220 - height, barWidth, height);
    ctx.fillStyle = '#738096';
    ctx.fillText(item.name, x + barWidth / 2, 238);
    ctx.fillStyle = '#172234';
    ctx.fillText(`${item.timeMs.toFixed(item.timeMs < 1 ? 3 : 2)} ms`, x + barWidth / 2, 208 - height);
  });
}

$$('.nav-item[data-page]').forEach((item) => item.addEventListener('click', () => openPage(item.dataset.page)));
$$('[data-go]').forEach((item) => item.addEventListener('click', () => openPage(item.dataset.go)));
$('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#newRequestBtn').addEventListener('click', () => openRequestModal());
$$('[data-open-request]').forEach((item) => item.addEventListener('click', () => openRequestModal()));
$('#addInventoryBtn').addEventListener('click', () => openInventoryModal());
$('#refreshBtn').addEventListener('click', async () => { await refreshAll(); showToast('Dashboard refreshed'); });
$$('[data-close-modal]').forEach((item) => item.addEventListener('click', () => $$('.modal-backdrop').forEach((modal) => modal.classList.remove('open'))));

$('#requestFilter').addEventListener('input', renderRequests);
$('#statusFilter').addEventListener('change', renderRequests);

$('#requestForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = $('#requestEditId').value;
  const body = { id: $('#requestId').value, area: $('#requestArea').value, location: $('#requestLocation').value, resource: $('#requestResource').value, quantity: Number($('#requestQuantity').value), priority: Number($('#requestPriority').value), notes: $('#requestNotes').value };
  try {
    if (id) await api(`/api/requests/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) });
    else await api('/api/requests', { method: 'POST', body: JSON.stringify(body) });
    $('#requestModal').classList.remove('open');
    await refreshAll();
    showToast(id ? 'Request updated successfully' : 'Request created successfully');
  } catch (error) { showApiError(error); }
});

$('#inventoryForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = $('#inventoryEditId').value;
  const body = { name: $('#inventoryName').value, available: Number($('#inventoryAvailable').value), unit: $('#inventoryUnit').value };
  try {
    if (id) await api(`/api/inventory/${id}`, { method: 'PUT', body: JSON.stringify(body) });
    else await api('/api/inventory', { method: 'POST', body: JSON.stringify(body) });
    $('#inventoryModal').classList.remove('open');
    await refreshAll();
    showToast(id ? 'Inventory updated successfully' : 'Resource added successfully');
  } catch (error) { showApiError(error); }
});

document.addEventListener('click', async (event) => {
  const editRequest = event.target.closest('[data-edit-request]');
  if (editRequest) openRequestModal(state.requests.find((item) => item.id === editRequest.dataset.editRequest));

  const deleteRequest = event.target.closest('[data-delete-request]');
  if (deleteRequest && confirm(`Delete ${deleteRequest.dataset.deleteRequest}?`)) {
    try { await api(`/api/requests/${encodeURIComponent(deleteRequest.dataset.deleteRequest)}`, { method: 'DELETE' }); await refreshAll(); showToast('Request deleted'); } catch (error) { showApiError(error); }
  }

  const editInventory = event.target.closest('[data-edit-inventory]');
  if (editInventory) openInventoryModal(state.inventory.find((item) => String(item.id) === editInventory.dataset.editInventory));

  const selectRequest = event.target.closest('[data-select-request]');
  if (selectRequest) {
    $$('.allocation-item').forEach((item) => item.classList.remove('selected'));
    selectRequest.classList.add('selected');
    showAllocationPreview(state.requests.find((item) => item.id === selectRequest.dataset.selectRequest));
  }

  const allocateSelected = event.target.closest('#allocateSelectedBtn');
  if (allocateSelected) {
    try { const result = await api('/api/allocate', { method: 'POST', body: JSON.stringify({ requestId: state.selectedRequest }) }); await refreshAll(); await loadAllocation(); showToast(`${result.allocated} units allocated · ${result.status}`); } catch (error) { showApiError(error); }
  }
});

$('#processNextBtn').addEventListener('click', async () => {
  try { const result = await api('/api/process-next', { method: 'POST' }); if (!result.processed) showToast(result.message); else { await refreshAll(); showToast(`${result.request}: ${result.allocated} units allocated`); } } catch (error) { showApiError(error); }
});

async function searchRequest() {
  const id = $('#searchInput').value.trim().toUpperCase();
  if (!id) return showToast('Enter a request ID');
  try {
    const response = await fetch(`/api/requests/search/${encodeURIComponent(id)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Search could not be completed.');
    $('#searchResult').innerHTML = data.found ? `<div class="search-result-card"><h3>${escapeHtml(data.request.id)} · ${escapeHtml(data.request.area)}</h3><div class="search-detail-grid"><div><span>Location</span><strong>${escapeHtml(data.request.location)}</strong></div><div><span>Resource</span><strong>${escapeHtml(data.request.resource)}</strong></div><div><span>Quantity</span><strong>${data.request.quantity}</strong></div><div><span>Priority</span><strong>${data.request.priority}</strong></div><div><span>Allocated</span><strong>${data.request.allocated_quantity}</strong></div><div><span>Status</span><strong>${escapeHtml(data.request.status)}</strong></div><div><span>Created</span><strong>${escapeHtml(data.request.created_at?.slice(0, 10))}</strong></div><div><span>Notes</span><strong>${escapeHtml(data.request.notes || 'None')}</strong></div></div></div>` : '<div class="no-data">No request found with that ID.</div>';
  } catch (error) { showApiError(error); }
}

$('#searchBtn').addEventListener('click', searchRequest);

$('#searchInput').addEventListener('keydown', (event) => { if (event.key === 'Enter') $('#searchBtn').click(); });
$('#runExperimentBtn').addEventListener('click', () => runExperiment().catch(showApiError));
$('#experimentSize').addEventListener('change', () => runExperiment().catch(showApiError));
window.addEventListener('resize', () => { if ($('#analysisPage').classList.contains('active')) runExperiment().catch(showApiError); });

refreshAll().then(() => refreshIcons()).catch(showApiError);
