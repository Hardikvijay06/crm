document.addEventListener('DOMContentLoaded', () => {
    // State
    let customers = [];

    // DOM Elements App
    const addBtn = document.getElementById('add-btn');
    const emptyAddBtn = document.getElementById('empty-add-btn');
    const modal = document.getElementById('customer-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const cancelBtn = document.getElementById('cancel-btn');
    const form = document.getElementById('customer-form');
    const modalTitle = document.getElementById('modal-title');

    const loadingState = document.getElementById('loading-state');
    const emptyState = document.getElementById('empty-state');
    const grid = document.getElementById('customers-grid');

    // Init
    fetchCustomers();

    // Events App
    addBtn.addEventListener('click', () => openModal());
    emptyAddBtn.addEventListener('click', () => openModal());
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    form.addEventListener('submit', handleFormSubmit);

    // --- App Functions --- //

    async function fetchCustomers() {
        showLoading();
        try {
            const response = await fetch('/api/customers');
            customers = await response.json();
            render();
        } catch (error) {
            console.error('Error fetching customers:', error);
        }
    }

    function render() {
        loadingState.classList.add('hidden');

        if (customers.length === 0) {
            emptyState.classList.remove('hidden');
            grid.classList.add('hidden');
        } else {
            emptyState.classList.add('hidden');
            grid.classList.remove('hidden');
            renderGrid();
        }
    }

    function renderGrid() {
        grid.innerHTML = '';
        customers.forEach(customer => {
            const card = document.createElement('div');
            card.className = 'glass-panel customer-card';
            card.style.animation = `fadeIn ${0.3 + (customers.indexOf(customer) * 0.1)}s ease`;

            const statusClass = `status-${customer.status ? customer.status.toLowerCase() : 'lead'}`;

            card.innerHTML = `
                <div class="card-header">
                    <div class="card-title">
                        <h3>${customer.name}</h3>
                        <p>${customer.company || 'No Company'}</p>
                    </div>
                    <span class="status-badge ${statusClass}">${customer.status || 'Lead'}</span>
                </div>
                <div class="card-body">
                    <div>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                        <span>${customer.email}</span>
                    </div>
                    ${customer.phone ? `
                    <div>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                        <span>${customer.phone}</span>
                    </div>
                    ` : ''}
                </div>
                <div class="card-actions">
                    <button class="btn btn-secondary btn-small edit-btn" data-id="${customer.id}">Edit</button>
                    <button class="btn btn-danger btn-small delete-btn" data-id="${customer.id}">Delete</button>
                </div>
            `;

            grid.appendChild(card);
        });

        // Attach action listeners
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                openModal(id);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                handleDelete(id);
            });
        });
    }

    function showLoading() {
        loadingState.classList.remove('hidden');
        emptyState.classList.add('hidden');
        grid.classList.add('hidden');
    }

    function openModal(id = null) {
        if (id) {
            const customer = customers.find(c => c.id === id);
            document.getElementById('customer-id').value = customer.id;
            document.getElementById('name').value = customer.name;
            document.getElementById('email').value = customer.email;
            document.getElementById('phone').value = customer.phone || '';
            document.getElementById('company').value = customer.company || '';
            document.getElementById('status').value = customer.status || 'Lead';
            document.getElementById('notes').value = customer.notes || '';
            modalTitle.textContent = 'Edit Customer';
        } else {
            form.reset();
            document.getElementById('customer-id').value = '';
            modalTitle.textContent = 'New Customer';
        }

        modal.classList.add('active');
        document.getElementById('name').focus();
    }

    function closeModal() {
        modal.classList.remove('active');
        setTimeout(() => form.reset(), 300);
    }

    async function handleFormSubmit(e) {
        e.preventDefault();

        const id = document.getElementById('customer-id').value;
        const customerData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value || null,
            phone: document.getElementById('phone').value,
            company: document.getElementById('company').value,
            status: document.getElementById('status').value,
            notes: document.getElementById('notes').value,
        };

        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/customers/${id}` : '/api/customers';

        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Saving...';
        btn.disabled = true;

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(customerData)
            });

            if (response.ok) {
                closeModal();
                await fetchCustomers();
            } else {
                const error = await response.json();
                console.error('Save failed:', error);
                alert('Validation error. Please check your inputs.');
            }
        } catch (error) {
            console.error('Error saving:', error);
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    }

    async function handleDelete(id) {
        if (!confirm('Are you sure you want to delete this customer?')) return;

        const btn = document.querySelector(`.delete-btn[data-id="${id}"]`);
        btn.textContent = '...';

        try {
            const response = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
            if (response.ok) {
                await fetchCustomers();
            }
        } catch (error) {
            console.error('Error deleting:', error);
            btn.textContent = 'Delete';
        }
    }
});
