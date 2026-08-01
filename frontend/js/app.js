import { api } from "./api.js?v=1.0.7";

// GLOBAL STATE
let currentUser = null;
let currentHospital = null;
let allHospitals = [];
let healthChart = null;
let activeChartFilter = null;
let cachedHospitalsWithStats = [];
let currentView = "dashboard";
let inventoryHospital = null;
let activeRegisterTab = "hospital";
let currentFilteredReports = [];

// DOM ELEMENTS
const DOM = {
    globalLoader: document.getElementById("global-loader"),
    loginContainer: document.getElementById("login-container"),
    mainLayout: document.getElementById("main-layout"),
    loginForm: document.getElementById("login-form"),
    loginEmail: document.getElementById("login-email"),
    loginPassword: document.getElementById("login-password"),
    loginError: document.getElementById("login-error"),
    
    // User Profile
    userAvatarInitials: document.getElementById("user-avatar-initials"),
    userName: document.getElementById("user-name"),
    userRole: document.getElementById("user-role"),
    
    // Navigation
    navDashboard: document.getElementById("nav-dashboard"),
    navAssets: document.getElementById("nav-assets"),
    navInventory: document.getElementById("nav-inventory"),
    navReports: document.getElementById("nav-reports"),
    navWifi: document.getElementById("nav-wifi"),
    navUsers: document.getElementById("nav-users"),
    btnLogout: document.getElementById("btn-logout"),
    btnCreateAsset: document.getElementById("btn-create-asset"),
    hospitalContextBadge: document.getElementById("hospital-context-badge"),
    hospitalContextName: document.getElementById("hospital-context-name"),
    
    // Page Title
    pageTitle: document.getElementById("page-title"),
    pageSubtitle: document.getElementById("page-subtitle"),
    
    // Views
    viewDashboard: document.getElementById("view-dashboard"),
    viewHospitalDetail: document.getElementById("view-hospital-detail"),
    viewInventory: document.getElementById("view-inventory"),
    viewReports: document.getElementById("view-reports"),
    viewWifi: document.getElementById("view-wifi"),
    viewUsers: document.getElementById("view-users"),
    
    // Dashboard Panel Elements
    statTotalHospitals: document.getElementById("stat-total-hospitals"),
    statTotalAssets: document.getElementById("stat-total-assets"),
    statActiveFaults: document.getElementById("stat-active-faults"),
    hospitalSearch: document.getElementById("hospital-search"),
    hospitalsList: document.getElementById("hospitals-list"),
    
    // Hospital Detail Panel Elements
    btnBackToDashboard: document.getElementById("btn-back-to-dashboard"),
    assetsHospitalSelectorGroup: document.getElementById("assets-hospital-selector-group"),
    assetsHospitalSelect: document.getElementById("assets-hospital-select"),
    detailHospitalName: document.getElementById("detail-hospital-name"),
    detailHospitalAddress: document.getElementById("detail-hospital-address"),
    detailHospitalPhone: document.getElementById("detail-hospital-phone"),
    detailHospitalOperator: document.getElementById("detail-hospital-operator"),
    detailHospitalCoordinatorName: document.getElementById("detail-hospital-coordinator-name"),
    detailHospitalCoordinatorNumber: document.getElementById("detail-hospital-coordinator-number"),
    detailStatTotal: document.getElementById("detail-stat-total"),
    detailStatFaulty: document.getElementById("detail-stat-faulty"),
    detailStatRepair: document.getElementById("detail-stat-repair"),
    assetSearch: document.getElementById("asset-search"),
    filterAssetType: document.getElementById("filter-asset-type"),
    filterAssetStatus: document.getElementById("filter-asset-status"),
    assetsTableBody: document.getElementById("assets-table-body"),

    // Hospital Inventory Panel Elements
    inventoryTitle: document.getElementById("inventory-title"),
    inventoryHospitalSelectorGroup: document.getElementById("inventory-hospital-selector-group"),
    inventoryHospitalSelect: document.getElementById("inventory-hospital-select"),
    inventoryAssetSearch: document.getElementById("inventory-asset-search"),
    filterInventoryAssetType: document.getElementById("filter-inventory-asset-type"),
    filterInventoryAssetStatus: document.getElementById("filter-inventory-asset-status"),
    inventoryAssetsTableBody: document.getElementById("inventory-assets-table-body"),
    btnAddInventoryAsset: document.getElementById("btn-add-inventory-asset"),
    
    // Reports Panel Elements
    filterReportStatus: document.getElementById("filter-report-status"),
    filterReportSeverity: document.getElementById("filter-report-severity"),
    reportsTimelineContainer: document.getElementById("reports-timeline-container"),
    faultBadgeCount: document.getElementById("fault-badge-count"),
    btnExportPdf: document.getElementById("btn-export-pdf"),
    btnExportWord: document.getElementById("btn-export-word"),
    usersTableBody: document.getElementById("users-table-body"),

    // Wifi Panel Elements
    wifiHospitalSelect: document.getElementById("wifi-hospital-select"),
    wifiTableBody: document.getElementById("wifi-table-body"),
    btnAddWifi: document.getElementById("btn-add-wifi"),
    wifiActionsHeader: document.getElementById("wifi-actions-header"),
    modalCreateWifi: document.getElementById("modal-create-wifi"),
    formCreateWifi: document.getElementById("form-create-wifi"),
    editWifiId: document.getElementById("edit-wifi-id"),
    wifiModalTitle: document.getElementById("wifi-modal-title"),
    wifiVendorName: document.getElementById("wifi-vendor-name"),
    wifiPlan: document.getElementById("wifi-plan"),
    wifiVendorNumber: document.getElementById("wifi-vendor-number"),
    wifiAccountNumber: document.getElementById("wifi-account-number"),
    wifiStartDate: document.getElementById("wifi-start-date"),
    wifiEndDate: document.getElementById("wifi-end-date"),
    btnSaveWifi: document.getElementById("btn-save-wifi"),
    
    // Modals
    modalAssetDetail: document.getElementById("modal-asset-detail"),
    assetDetailBody: document.getElementById("asset-detail-body"),
    
    modalReportFault: document.getElementById("modal-report-fault"),
    formReportFault: document.getElementById("form-report-fault"),
    reportAssetId: document.getElementById("report-asset-id"),
    reportAssetDisplay: document.getElementById("report-asset-display"),
    reportSeverity: document.getElementById("report-severity"),
    reportDescription: document.getElementById("report-description"),
    
    modalCreateAsset: document.getElementById("modal-create-asset"),
    formCreateAsset: document.getElementById("form-create-asset"),
    editAssetId: document.getElementById("edit-asset-id"),
    assetModalTitle: document.getElementById("asset-modal-title"),
    assetHospital: document.getElementById("asset-hospital"),
    assetType: document.getElementById("asset-type"),
    assetName: document.getElementById("asset-name"),
    assetModel: document.getElementById("asset-model"),
    assetSerial: document.getElementById("asset-serial"),
    assetIp: document.getElementById("asset-ip"),
    assetWifi: document.getElementById("asset-wifi"),
    assetMac: document.getElementById("asset-mac"),
    assetIsInventory: document.getElementById("asset-is-inventory"),
    assetSpecsJson: document.getElementById("asset-specs-json"),
    btnSaveAsset: document.getElementById("btn-save-asset"),
    
    // User Profile settings & triggers
    userProfileBadge: document.querySelector(".user-profile-badge"),
    modalEditProfile: document.getElementById("modal-edit-profile"),
    formEditProfile: document.getElementById("form-edit-profile"),
    profileName: document.getElementById("profile-name"),
    profileEmail: document.getElementById("profile-email"),
    profilePassword: document.getElementById("profile-password"),
    profileError: document.getElementById("profile-error"),
    profileSuccess: document.getElementById("profile-success"),
    
    btnCreateHospital: document.getElementById("btn-create-hospital"),
    btnNavAddSpareAsset: document.getElementById("btn-nav-add-spare-asset"),
    btnNavAddWifi: document.getElementById("btn-nav-add-wifi"),
    modalCreateHospital: document.getElementById("modal-create-hospital"),
    formCreateHospital: document.getElementById("form-create-hospital"),
    tabRegisterHospital: document.getElementById("tab-register-hospital"),
    tabRegisterRoles: document.getElementById("tab-register-roles"),
    sectionRegisterHospital: document.getElementById("section-register-hospital"),
    sectionRegisterRoles: document.getElementById("section-register-roles"),
    registerRole: document.getElementById("register-role"),
    registerName: document.getElementById("register-name"),
    hospitalName: document.getElementById("hospital-name"),
    hospitalCode: document.getElementById("hospital-code"),
    hospitalAddress: document.getElementById("hospital-address"),
    hospitalPhone: document.getElementById("hospital-phone"),
    hospitalOperator: document.getElementById("hospital-operator"),
    hospitalCoordinatorName: document.getElementById("hospital-coordinator-name"),
    hospitalCoordinatorNumber: document.getElementById("hospital-coordinator-number"),
    hospitalEmail: document.getElementById("hospital-email"),
    hospitalPassword: document.getElementById("hospital-password"),
    btnEditProfileTrigger: document.getElementById("btn-edit-profile-trigger"),

    // Edit Report Modal Elements
    modalEditReport: document.getElementById("modal-edit-report"),
    formEditReport: document.getElementById("form-edit-report"),
    editReportId: document.getElementById("edit-report-id"),
    editReportAssetDisplay: document.getElementById("edit-report-asset-display"),
    editReportSeverity: document.getElementById("edit-report-severity"),
    editReportStatusGroup: document.getElementById("edit-report-status-group"),
    editReportStatus: document.getElementById("edit-report-status"),
    editReportDescription: document.getElementById("edit-report-description"),

    // Edit Hospital Modal Elements
    btnEditHospitalTrigger: document.getElementById("btn-edit-hospital-trigger"),
    btnDeleteHospitalTrigger: document.getElementById("btn-delete-hospital-trigger"),
    btnNavDeleteHospital: document.getElementById("btn-nav-delete-hospital"),
    modalEditHospital: document.getElementById("modal-edit-hospital"),
    formEditHospital: document.getElementById("form-edit-hospital"),
    editHospitalId: document.getElementById("edit-hospital-id"),
    editHospitalName: document.getElementById("edit-hospital-name"),
    editHospitalCode: document.getElementById("edit-hospital-code"),
    editHospitalAddress: document.getElementById("edit-hospital-address"),
    editHospitalPhone: document.getElementById("edit-hospital-phone"),
    editHospitalOperator: document.getElementById("edit-hospital-operator"),
    editHospitalCoordinatorName: document.getElementById("edit-hospital-coordinator-name"),
    editHospitalCoordinatorNumber: document.getElementById("edit-hospital-coordinator-number"),

    // Spec template button
    btnLoadSpecTemplate: document.getElementById("btn-load-spec-template")
};

// INITIALIZATION
window.addEventListener("DOMContentLoaded", () => {
    initApp();
});

// Listen for global 401 events
window.addEventListener("unauthorized", () => {
    logoutUser();
});

async function initApp() {
    showLoader(true);
    bindEvents();
    
    if (api.isAuthenticated()) {
        try {
            await fetchUserProfile();
            loadInitialView();
        } catch (error) {
            console.error("Auth initialization failed:", error);
            logoutUser();
        }
    } else {
        showLoginScreen();
    }
    showLoader(false);
}

// BIND DOM EVENTS
function bindEvents() {
    // Login
    DOM.loginForm.addEventListener("submit", handleLogin);
    
    // Logout
    DOM.btnLogout.addEventListener("click", logoutUser);
    
    // Navigation Views
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const view = link.getAttribute("data-view");
            navigateTo(view);
            
            // Close mobile sidebar on navigation link click
            const sidebar = document.querySelector(".sidebar");
            const overlay = document.getElementById("sidebar-overlay");
            if (sidebar && sidebar.classList.contains("open")) {
                sidebar.classList.remove("open");
                overlay.classList.remove("active");
            }
        });
    });

    // Mobile Sidebar Toggle and Backdrop Close
    const btnSidebarToggle = document.getElementById("btn-sidebar-toggle");
    if (btnSidebarToggle) {
        btnSidebarToggle.addEventListener("click", () => {
            const sidebar = document.querySelector(".sidebar");
            const overlay = document.getElementById("sidebar-overlay");
            if (sidebar && overlay) {
                sidebar.classList.toggle("open");
                overlay.classList.toggle("active");
            }
        });
    }

    const btnSidebarClose = document.getElementById("btn-sidebar-close");
    if (btnSidebarClose) {
        btnSidebarClose.addEventListener("click", () => {
            const sidebar = document.querySelector(".sidebar");
            const overlay = document.getElementById("sidebar-overlay");
            if (sidebar && overlay) {
                sidebar.classList.remove("open");
                overlay.classList.remove("active");
            }
        });
    }

    const sidebarOverlay = document.getElementById("sidebar-overlay");
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", () => {
            const sidebar = document.querySelector(".sidebar");
            if (sidebar) {
                sidebar.classList.remove("open");
                sidebarOverlay.classList.remove("active");
            }
        });
    }
    
    // Dashboard Search
    DOM.hospitalSearch.addEventListener("input", filterHospitalsList);
    
    // Hospital Detail back button
    DOM.btnBackToDashboard.addEventListener("click", () => {
        navigateTo("dashboard");
    });
    
    // Hospital Asset filtering
    DOM.assetSearch.addEventListener("input", renderAssetsTable);
    DOM.filterAssetType.addEventListener("change", renderAssetsTable);
    DOM.filterAssetStatus.addEventListener("change", renderAssetsTable);
    
    // Reports filtering
    DOM.filterReportStatus.addEventListener("change", loadReports);
    DOM.filterReportSeverity.addEventListener("change", loadReports);
    if (DOM.btnExportPdf) DOM.btnExportPdf.addEventListener("click", exportReportsToPDF);
    if (DOM.btnExportWord) DOM.btnExportWord.addEventListener("click", exportReportsToWord);
    
    // Modals Close Trigger
    document.querySelectorAll(".btn-close-modal").forEach(btn => {
        btn.addEventListener("click", () => {
            const modalId = btn.getAttribute("data-modal");
            closeModal(modalId);
        });
    });
    
    // Asset Forms
    DOM.btnCreateAsset.addEventListener("click", () => openAssetFormModal());
    DOM.formCreateAsset.addEventListener("submit", handleAssetFormSubmit);
    DOM.formReportFault.addEventListener("submit", handleReportFaultSubmit);
    DOM.btnLoadSpecTemplate.addEventListener("click", handleLoadSpecTemplate);
    
    // Hospital Registration Form
    DOM.btnCreateHospital.addEventListener("click", () => {
        const successDiv = document.getElementById("register-hospital-success");
        const errorDiv = document.getElementById("register-hospital-error");
        if (successDiv) successDiv.classList.add("hidden");
        if (errorDiv) errorDiv.classList.add("hidden");
        DOM.formCreateHospital.reset();
        switchRegisterTab("hospital");
        openModal("modal-create-hospital");
    });
    DOM.formCreateHospital.addEventListener("submit", handleCreateHospitalSubmit);

    // Sign-In Page Register Link
    const registerLink = document.getElementById("link-register-hospital");
    if (registerLink) {
        registerLink.addEventListener("click", (e) => {
            e.preventDefault();
            const successDiv = document.getElementById("register-hospital-success");
            const errorDiv = document.getElementById("register-hospital-error");
            if (successDiv) successDiv.classList.add("hidden");
            if (errorDiv) errorDiv.classList.add("hidden");
            DOM.formCreateHospital.reset();
            switchRegisterTab("hospital");
            openModal("modal-create-hospital");
        });
    }

    // Registration Form Modal Tabs
    if (DOM.tabRegisterHospital) {
        DOM.tabRegisterHospital.addEventListener("click", () => switchRegisterTab("hospital"));
    }
    if (DOM.tabRegisterRoles) {
        DOM.tabRegisterRoles.addEventListener("click", () => switchRegisterTab("roles"));
    }

    // Edit Report Form
    DOM.formEditReport.addEventListener("submit", handleEditReportSubmit);

    // Edit Hospital Form
    if (DOM.btnEditHospitalTrigger) {
        DOM.btnEditHospitalTrigger.addEventListener("click", openEditHospitalModal);
    }
    DOM.formEditHospital.addEventListener("submit", handleEditHospitalSubmit);
    
    // User Profile Settings Form
    DOM.userProfileBadge.addEventListener("click", openProfileModal);
    if (DOM.btnEditProfileTrigger) {
        DOM.btnEditProfileTrigger.addEventListener("click", (e) => {
            e.stopPropagation(); // prevent parent badge click bubble
            openProfileModal();
        });
    }
    DOM.formEditProfile.addEventListener("submit", handleEditProfileSubmit);
    
    // Wifi Event Listeners
    if (DOM.wifiHospitalSelect) DOM.wifiHospitalSelect.addEventListener("change", handleWifiHospitalChange);
    if (DOM.btnAddWifi) DOM.btnAddWifi.addEventListener("click", () => openWifiFormModal());
    if (DOM.formCreateWifi) DOM.formCreateWifi.addEventListener("submit", handleWifiFormSubmit);
    if (DOM.btnNavAddWifi) DOM.btnNavAddWifi.addEventListener("click", () => openWifiFormModal());
    if (DOM.btnNavAddSpareAsset) DOM.btnNavAddSpareAsset.addEventListener("click", () => openAssetFormModal(null, true));
    
    // Password visibility toggles
    document.querySelectorAll(".btn-toggle-password").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const targetId = btn.getAttribute("data-target");
            const input = document.getElementById(targetId);
            const eyeOpen = btn.querySelector(".eye-open");
            const eyeClosed = btn.querySelector(".eye-closed");
            
            if (input.type === "password") {
                input.type = "text";
                eyeOpen.classList.add("hidden");
                eyeClosed.classList.remove("hidden");
            } else {
                input.type = "password";
                eyeOpen.classList.remove("hidden");
                eyeClosed.classList.add("hidden");
            }
        });
    });

    // Inventory search/filtering & selectors
    if (DOM.inventoryAssetSearch) DOM.inventoryAssetSearch.addEventListener("input", renderInventoryTable);
    if (DOM.filterInventoryAssetType) DOM.filterInventoryAssetType.addEventListener("change", renderInventoryTable);
    if (DOM.filterInventoryAssetStatus) DOM.filterInventoryAssetStatus.addEventListener("change", renderInventoryTable);
    if (DOM.inventoryHospitalSelect) DOM.inventoryHospitalSelect.addEventListener("change", handleInventoryHospitalChange);
    if (DOM.assetsHospitalSelect) DOM.assetsHospitalSelect.addEventListener("change", handleAssetsHospitalChange);
    if (DOM.btnAddInventoryAsset) DOM.btnAddInventoryAsset.addEventListener("click", () => openAssetFormModal(null, true));
    if (DOM.btnDeleteHospitalTrigger) DOM.btnDeleteHospitalTrigger.addEventListener("click", handleDeleteHospitalSubmit);
    if (DOM.btnNavDeleteHospital) DOM.btnNavDeleteHospital.addEventListener("click", handleDeleteHospitalSubmit);
}

// LOADER HELPERS
function showLoader(show) {
    if (show) {
        DOM.globalLoader.classList.remove("hidden");
    } else {
        DOM.globalLoader.classList.add("hidden");
    }
}

// AUTHENTICATION FLOWS
function showLoginScreen() {
    currentUser = null;
    DOM.loginContainer.classList.remove("hidden");
    DOM.mainLayout.classList.add("hidden");
    DOM.loginEmail.value = "";
    DOM.loginPassword.value = "";
    DOM.loginError.classList.add("hidden");
    lucide.createIcons();
}

async function handleLogin(e) {
    e.preventDefault();
    showLoader(true);
    DOM.loginError.classList.add("hidden");
    
    const email = DOM.loginEmail.value;
    const password = DOM.loginPassword.value;
    
    try {
        await api.login(email, password);
        await fetchUserProfile();
        loadInitialView();
    } catch (err) {
        DOM.loginError.textContent = err.message || "Failed to log in";
        DOM.loginError.classList.remove("hidden");
    } finally {
        showLoader(false);
    }
}

async function fetchUserProfile() {
    currentUser = await api.getMe();
    
    // Display names and roles in UI
    DOM.userName.textContent = currentUser.name;
    DOM.userRole.textContent = currentUser.role.replace("_", " ");
    DOM.userAvatarInitials.textContent = currentUser.name.split(" ").map(n => n[0]).join("").substring(0, 2);
    
    // Control role based features
    if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE" || currentUser.role === "FOSS_EXECUTIVE") {
        DOM.btnCreateAsset.classList.remove("hidden");
        DOM.btnCreateHospital.classList.remove("hidden");
        DOM.navDashboard.classList.remove("hidden");
        DOM.navWifi.classList.remove("hidden");
        
        if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE") {
            DOM.navUsers.classList.remove("hidden");
        } else {
            DOM.navUsers.classList.add("hidden");
        }
    } else {
        // Hospital Manager
        DOM.btnCreateAsset.classList.remove("hidden"); // Managers can create assets!
        DOM.btnCreateHospital.classList.add("hidden");
        DOM.navDashboard.classList.remove("hidden"); // Show dashboard (hospitals list selection restricted to their own)
        DOM.navWifi.classList.add("hidden");
        DOM.navUsers.classList.add("hidden");
    }
    lucide.createIcons();
}

function logoutUser() {
    api.clearToken();
    showLoginScreen();
}

// ROUTING AND NAVIGATION
function loadInitialView() {
    DOM.loginContainer.classList.add("hidden");
    DOM.mainLayout.classList.remove("hidden");
    
    // All roles navigate to dashboard view
    navigateTo("dashboard");
    
    // Start polling reports badge count
    updateFaultBadgeCount();
    setInterval(updateFaultBadgeCount, 30000);
}

function updateNavbarActions(viewName) {
    // Hide all navbar action buttons first
    if (DOM.btnCreateHospital) DOM.btnCreateHospital.classList.add("hidden");
    if (DOM.btnCreateAsset) DOM.btnCreateAsset.classList.add("hidden");
    if (DOM.btnNavAddSpareAsset) DOM.btnNavAddSpareAsset.classList.add("hidden");
    if (DOM.btnNavAddWifi) DOM.btnNavAddWifi.classList.add("hidden");
    if (DOM.btnNavDeleteHospital) DOM.btnNavDeleteHospital.classList.add("hidden");
    if (DOM.hospitalContextBadge) DOM.hospitalContextBadge.classList.add("hidden");

    if (!currentUser) return;

    if (viewName === "dashboard") {
        if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE" || currentUser.role === "FOSS_EXECUTIVE") {
            if (DOM.btnCreateHospital) DOM.btnCreateHospital.classList.remove("hidden");
        }
    } else if (viewName === "assets") {
        if (DOM.btnCreateAsset) DOM.btnCreateAsset.classList.remove("hidden");
        if (currentHospital && DOM.hospitalContextBadge) {
            DOM.hospitalContextName.textContent = currentHospital.name;
            DOM.hospitalContextBadge.classList.remove("hidden");
        }
        if (currentHospital && (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE")) {
            if (DOM.btnNavDeleteHospital) DOM.btnNavDeleteHospital.classList.remove("hidden");
        }
    } else if (viewName === "inventory") {
        if (DOM.btnNavAddSpareAsset) {
            DOM.btnNavAddSpareAsset.classList.remove("hidden");
        }
    } else if (viewName === "wifi") {
        const isITExec = currentUser.role === "IT_EXECUTIVE" || currentUser.role === "ADMIN";
        if (isITExec && DOM.btnNavAddWifi) {
            DOM.btnNavAddWifi.classList.remove("hidden");
        }
    }
}

function navigateTo(viewName) {
    currentView = viewName;
    
    // Uncheck other nav links
    document.querySelectorAll(".nav-link").forEach(link => {
        if (link.getAttribute("data-view") === viewName) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });

    // Hide all view panels
    DOM.viewDashboard.classList.add("hidden");
    DOM.viewHospitalDetail.classList.add("hidden");
    DOM.viewInventory.classList.add("hidden");
    DOM.viewReports.classList.add("hidden");
    DOM.viewWifi.classList.add("hidden");
    DOM.viewUsers.classList.add("hidden");
    DOM.hospitalContextBadge.classList.add("hidden");
    
    if (viewName === "dashboard") {
        DOM.pageTitle.textContent = "Hospitals Dashboard";
        DOM.pageSubtitle.textContent = "Overview of affiliated healthcare facilities";
        DOM.viewDashboard.classList.remove("hidden");
        loadDashboard();
    } else if (viewName === "assets") {
        DOM.pageTitle.textContent = "Hospital Assets Specifications";
        DOM.pageSubtitle.textContent = "IT hardware configuration and network properties";
        DOM.viewHospitalDetail.classList.remove("hidden");
        loadAssetsPage();
    } else if (viewName === "inventory") {
        DOM.pageTitle.textContent = "Hospital Inventory Specifications";
        DOM.pageSubtitle.textContent = "Spare hardware configuration and stored inventory";
        DOM.viewInventory.classList.remove("hidden");
        loadInventoryPage();
    } else if (viewName === "reports") {
        DOM.pageTitle.textContent = "Fault Notifications";
        DOM.pageSubtitle.textContent = "Logs of reported hardware/software issues";
        DOM.viewReports.classList.remove("hidden");
        loadReports();
    } else if (viewName === "wifi") {
        DOM.pageTitle.textContent = "Wifi Connection Details";
        DOM.pageSubtitle.textContent = "Wireless internet plans and recharge details";
        DOM.viewWifi.classList.remove("hidden");
        loadWifiPage();
    } else if (viewName === "users") {
        DOM.pageTitle.textContent = "User Management";
        DOM.pageSubtitle.textContent = "View, edit passwords, and delete application users";
        DOM.viewUsers.classList.remove("hidden");
        loadUsersPage();
    }
    
    updateNavbarActions(viewName);
    lucide.createIcons();
}

async function navigateToHospital(hospitalId) {
    // 1. Set sidebar active tab to "Hospital Assets"
    document.querySelectorAll(".nav-link").forEach(link => {
        if (link.getAttribute("data-view") === "assets") {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });
    
    // 2. Set currentView and show the panel
    currentView = "assets";
    DOM.viewDashboard.classList.add("hidden");
    DOM.viewReports.classList.add("hidden");
    DOM.viewInventory.classList.add("hidden");
    DOM.viewHospitalDetail.classList.remove("hidden");
    
    DOM.pageTitle.textContent = "Hospital Assets Specifications";
    DOM.pageSubtitle.textContent = "IT hardware configuration and network properties";
    
    showLoader(true);
    try {
        currentHospital = await api.getHospitalDetail(hospitalId);
        
        if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE" || currentUser.role === "FOSS_EXECUTIVE") {
            DOM.assetsHospitalSelectorGroup.classList.remove("hidden");
            allHospitals = await api.getHospitals();
            
            // Populate dropdown
            DOM.assetsHospitalSelect.innerHTML = "";
            allHospitals.forEach(h => {
                const opt = document.createElement("option");
                opt.value = h.id;
                opt.textContent = h.name;
                DOM.assetsHospitalSelect.appendChild(opt);
            });
            DOM.assetsHospitalSelect.value = hospitalId;
        } else {
            DOM.assetsHospitalSelectorGroup.classList.add("hidden");
        }
        
        await renderAssetsPageContent(hospitalId);
    } catch (err) {
        console.error("Failed to navigate to hospital:", err);
    } finally {
        showLoader(false);
        lucide.createIcons();
    }
}

async function loadAssetsPage() {
    showLoader(true);
    try {
        if (currentUser.role === "HOSPITAL_MANAGER") {
            DOM.assetsHospitalSelectorGroup.classList.add("hidden");
            renderAssetsPageContent(currentUser.hospital_id);
        } else {
            // ADMIN or IT_EXECUTIVE
            DOM.assetsHospitalSelectorGroup.classList.remove("hidden");
            allHospitals = await api.getHospitals();
            
            // Populate dropdown
            DOM.assetsHospitalSelect.innerHTML = "";
            allHospitals.forEach(h => {
                const opt = document.createElement("option");
                opt.value = h.id;
                opt.textContent = h.name;
                DOM.assetsHospitalSelect.appendChild(opt);
            });
            
            // Default select
            let selectedId = allHospitals[0]?.id;
            if (currentHospital && allHospitals.some(h => h.id === currentHospital.id)) {
                selectedId = currentHospital.id;
            }
            
            if (selectedId) {
                DOM.assetsHospitalSelect.value = selectedId;
                await renderAssetsPageContent(selectedId);
            } else {
                DOM.assetsTableBody.innerHTML = `
                    <tr>
                        <td colspan="7" style="text-align: center; padding: 30px;" class="text-secondary">
                            No hospitals registered yet.
                        </td>
                    </tr>
                `;
            }
        }
    } catch (err) {
        console.error("Failed to load assets page:", err);
    } finally {
        showLoader(false);
        lucide.createIcons();
    }
}

async function renderAssetsPageContent(hospitalId) {
    currentHospital = await api.getHospitalDetail(hospitalId);
    
    // Fill banner fields
    DOM.detailHospitalName.textContent = currentHospital.name;
    DOM.detailHospitalAddress.textContent = currentHospital.address || "No address supplied";
    DOM.detailHospitalPhone.textContent = currentHospital.phone || "No contact info";
    DOM.detailHospitalOperator.textContent = currentHospital.operator_name || "N/A";
    DOM.detailHospitalCoordinatorName.textContent = currentHospital.coordinator_name || "N/A";
    DOM.detailHospitalCoordinatorNumber.textContent = currentHospital.coordinator_number || "N/A";
    
    if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE" || currentUser.role === "FOSS_EXECUTIVE") {
        DOM.btnEditHospitalTrigger.classList.remove("hidden");
    } else {
        DOM.btnEditHospitalTrigger.classList.add("hidden");
    }

    // Admin and IT Executive can delete a hospital
    if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE") {
        DOM.btnDeleteHospitalTrigger.classList.remove("hidden");
    } else {
        DOM.btnDeleteHospitalTrigger.classList.add("hidden");
    }

    // Render assets
    renderAssetsTable();
    
    // Render statistics
    const stats = await api.getHospitalStats(hospitalId);
    DOM.detailStatTotal.textContent = stats.total;
    DOM.detailStatFaulty.textContent = stats.faulty;
    DOM.detailStatRepair.textContent = stats.under_repair;
    updateNavbarActions("assets");
}

async function handleAssetsHospitalChange(e) {
    const selectedId = parseInt(e.target.value);
    if (!selectedId) return;
    showLoader(true);
    try {
        await renderAssetsPageContent(selectedId);
    } catch (err) {
        console.error("Failed to fetch hospital assets details:", err);
    } finally {
        showLoader(false);
        lucide.createIcons();
    }
}

// DASHBOARD LOAD AND GRAPHICS
async function loadDashboard() {
    showLoader(true);
    try {
        allHospitals = await api.getHospitals();
        
        // Compute summary aggregates
        let totalAssets = 0;
        let activeFaulty = 0;
        let totalUnderRepair = 0;
        let totalReplaced = 0;
        
        const hospitalsWithStats = await Promise.all(
            allHospitals.map(async h => {
                const stats = await api.getHospitalStats(h.id);
                totalAssets += stats.total;
                activeFaulty += stats.faulty;
                totalUnderRepair += stats.under_repair;
                totalReplaced += stats.replaced;
                return { ...h, stats };
            })
        );
        
        DOM.statTotalHospitals.textContent = allHospitals.length;
        DOM.statTotalAssets.textContent = totalAssets;
        DOM.statActiveFaults.textContent = activeFaulty;
        
        // Hide total hospitals card and change title if Hospital Manager
        const cardHospitals = document.getElementById("stat-card-hospitals");
        if (cardHospitals) {
            if (currentUser.role === "HOSPITAL_MANAGER") {
                cardHospitals.classList.add("hidden");
            } else {
                cardHospitals.classList.remove("hidden");
            }
        }
        
        const titleEl = document.getElementById("hospitals-list-title");
        if (titleEl) {
            titleEl.textContent = currentUser.role === "HOSPITAL_MANAGER" ? "My Hospital" : "Affiliated Hospitals";
        }
        
        // Cache hospital statistics data locally
        cachedHospitalsWithStats = hospitalsWithStats;
        
        // Render hospitals list (applies active filters)
        applyDashboardFilters();
        
        // Draw Chart
        renderHealthChart(totalAssets - activeFaulty - totalUnderRepair - totalReplaced, activeFaulty, totalUnderRepair, totalReplaced);
        
    } catch (err) {
        console.error("Failed to load dashboard:", err);
    } finally {
        showLoader(false);
    }
}

function renderHospitalsList(hospitals) {
    DOM.hospitalsList.innerHTML = "";
    if (hospitals.length === 0) {
        DOM.hospitalsList.innerHTML = `<p class="text-secondary">No affiliated hospitals found.</p>`;
        return;
    }
    
    hospitals.forEach(h => {
        const card = document.createElement("div");
        card.className = "hospital-card";
        card.setAttribute("data-id", h.id);
        
        const faultyGlow = h.stats.faulty > 0 
            ? `<span class="badge badge-danger"><i data-lucide="alert-circle" style="width:12px;height:12px;display:inline;margin-right:4px;"></i> ${h.stats.faulty} Faults</span>`
            : `<span class="badge badge-success">All Clear</span>`;
            
        card.innerHTML = `
            <div class="hospital-card-top">
                <h5>${h.name}</h5>
                <p><i data-lucide="map-pin" style="width:12px;height:12px;display:inline;"></i> ${h.address || 'Location undefined'}</p>
            </div>
            <div class="hospital-card-footer">
                <span class="hospital-asset-count"><i data-lucide="monitor"></i> ${h.stats.total} Assets</span>
                ${faultyGlow}
            </div>
        `;
        
        card.addEventListener("click", () => {
            navigateToHospital(h.id);
        });
        
        DOM.hospitalsList.appendChild(card);
    });
    lucide.createIcons();
}

function filterHospitalsList() {
    const query = DOM.hospitalSearch.value.toLowerCase();
    document.querySelectorAll(".hospital-card").forEach(card => {
        const name = card.querySelector("h5").textContent.toLowerCase();
        const address = card.querySelector("p").textContent.toLowerCase();
        if (name.includes(query) || address.includes(query)) {
            card.classList.remove("hidden");
        } else {
            card.classList.add("hidden");
        }
    });
}

function renderHealthChart(working, faulty, repair, replaced) {
    if (healthChart) {
        healthChart.destroy();
    }
    
    const ctx = document.getElementById("health-chart").getContext("2d");
    healthChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Working', 'Faulty', 'Under Repair', 'Replaced'],
            datasets: [{
                data: [working, faulty, repair, replaced],
                backgroundColor: ['#10b981', '#ef4444', '#f59e0b', '#3b82f6'],
                borderColor: '#141b2d',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            onClick: (event, activeElements) => {
                if (activeElements.length > 0) {
                    const clickedIndex = activeElements[0].index;
                    const statusLabel = healthChart.data.labels[clickedIndex];
                    toggleChartFilter(statusLabel);
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        font: { family: 'Inter', size: 11 }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

// HOSPITAL ASSETS SPECIFICATION VIEW
function renderAssetsTable() {
    if (!currentHospital) return;
    
    DOM.assetsTableBody.innerHTML = "";
    
    const searchQuery = DOM.assetSearch.value.toLowerCase();
    const typeFilter = DOM.filterAssetType.value;
    const statusFilter = DOM.filterAssetStatus.value;
    
    const filteredAssets = currentHospital.assets.filter(asset => {
        const matchesSearch = asset.name.toLowerCase().includes(searchQuery) ||
                             asset.model.toLowerCase().includes(searchQuery) ||
                             asset.serial_number.toLowerCase().includes(searchQuery) ||
                             (asset.ip_address && asset.ip_address.includes(searchQuery));
        
        const matchesType = !typeFilter || asset.type === typeFilter;
        const matchesStatus = !statusFilter || asset.status === statusFilter;
        const isNotInventory = !asset.is_inventory; // Filter out stored inventory items
        
        return matchesSearch && matchesType && matchesStatus && isNotInventory;
    });

    if (filteredAssets.length === 0) {
        DOM.assetsTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 30px;" class="text-secondary">
                    No active IT assets found.
                </td>
            </tr>
        `;
        return;
    }
    
    filteredAssets.forEach(asset => {
        const tr = document.createElement("tr");
        
        let statusClass = "status-working";
        let statusText = "Working";
        if (asset.status === "Faulty") {
            statusClass = "status-faulty";
            statusText = "Faulty";
        } else if (asset.status === "Under_Repair") {
            statusClass = "status-repair";
            statusText = "Under Repair";
        } else if (asset.status === "Replaced") {
            statusClass = "status-replaced";
            statusText = "Replaced";
        }
        
        // Construct action items based on user roles
        let actionButtons = `
            <button class="btn btn-xs btn-outline-info btn-view-specs" data-id="${asset.id}">View</button>
        `;
        
        if (currentUser.role === "HOSPITAL_MANAGER" && asset.status !== "Faulty") {
            // Let them report fault if it's not already reported
            actionButtons += `
                <button class="btn btn-xs btn-outline-danger btn-report-fault" data-id="${asset.id}" data-name="${asset.name}">Report Fault</button>
            `;
        }
        
        if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE" || currentUser.role === "FOSS_EXECUTIVE" || currentUser.role === "HOSPITAL_MANAGER") {
            // Edit details
            actionButtons += `
                <button class="btn btn-xs btn-outline-warning btn-edit-asset" data-id="${asset.id}">Edit</button>
            `;
        }
        
        if (currentUser.role === "ADMIN" || currentUser.role === "HOSPITAL_MANAGER") {
            // Delete (restricted to admin and hospital manager)
            actionButtons += `
                <button class="btn btn-xs btn-outline-danger btn-delete-asset" data-id="${asset.id}">Delete</button>
            `;
        }

        tr.innerHTML = `
            <td><strong>${asset.name}</strong><br><small class="text-muted">${asset.serial_number}</small></td>
            <td><span class="badge badge-primary">${asset.type}</span></td>
            <td>${asset.model}</td>
            <td><code>${asset.ip_address || 'N/A'}</code></td>
            <td>${asset.wifi_name || '<span class="text-muted">Ethernet</span>'}</td>
            <td>
                <span class="status-pill ${statusClass}">
                    <span class="status-dot-pulse"></span>
                    ${statusText}
                </span>
            </td>
            <td>
                <div class="table-actions">
                    ${actionButtons}
                </div>
            </td>
        `;
        
        DOM.assetsTableBody.appendChild(tr);
    });
    
    // Bind actions on dynamically rendered rows
    DOM.assetsTableBody.querySelectorAll(".btn-view-specs").forEach(btn => {
        btn.addEventListener("click", () => showAssetDetailModal(btn.getAttribute("data-id")));
    });
    DOM.assetsTableBody.querySelectorAll(".btn-report-fault").forEach(btn => {
        btn.addEventListener("click", () => openReportFaultModal(btn.getAttribute("data-id"), btn.getAttribute("data-name")));
    });
    DOM.assetsTableBody.querySelectorAll(".btn-edit-asset").forEach(btn => {
        btn.addEventListener("click", () => openAssetFormModal(btn.getAttribute("data-id")));
    });
    DOM.assetsTableBody.querySelectorAll(".btn-delete-asset").forEach(btn => {
        btn.addEventListener("click", () => handleDeleteAsset(btn.getAttribute("data-id")));
    });

    lucide.createIcons();
}

// VIEW SPECIFICATIONS MODAL
async function showAssetDetailModal(assetId) {
    showLoader(true);
    try {
        const asset = await api.getAsset(assetId);
        
        let detailsHtml = "";
        if (asset.details && Object.keys(asset.details).length > 0) {
            detailsHtml = Object.entries(asset.details).map(([key, val]) => `
                <div class="spec-item">
                    <div class="spec-label">${key.replace("_", " ")}</div>
                    <div class="spec-value">${val}</div>
                </div>
            `).join("");
        } else {
            detailsHtml = `<p class="text-secondary col-span-2">No additional specifications stored.</p>`;
        }
        
        DOM.assetDetailBody.innerHTML = `
            <div class="spec-grid mb-4">
                <div class="spec-item">
                    <div class="spec-label">Serial Number</div>
                    <div class="spec-value">${asset.serial_number}</div>
                </div>
                <div class="spec-item">
                    <div class="spec-label">Network IP Address</div>
                    <div class="spec-value"><code>${asset.ip_address || "None"}</code></div>
                </div>
                <div class="spec-item">
                    <div class="spec-label">Wi-Fi Connection SSID</div>
                    <div class="spec-value">${asset.wifi_name || "Wired / Ethernet"}</div>
                </div>
                <div class="spec-item">
                    <div class="spec-label">Hardware MAC Address</div>
                    <div class="spec-value"><code>${asset.mac_address || "None"}</code></div>
                </div>
            </div>
            
            <h4 class="mb-3">Device Technical Configurations</h4>
            <div class="spec-grid">
                <div class="spec-item">
                    <div class="spec-label">Brand / Model</div>
                    <div class="spec-value">${asset.model}</div>
                </div>
                <div class="spec-item">
                    <div class="spec-label">Category / Type</div>
                    <div class="spec-value">${asset.type}</div>
                </div>
                ${detailsHtml}
            </div>
        `;
        
        openModal("modal-asset-detail");
    } catch (err) {
        console.error("Failed to load asset specs:", err);
    } finally {
        showLoader(false);
    }
}

// FAULT REPORTS LOG TIMELINE
async function loadReports() {
    showLoader(true);
    const filter = DOM.filterReportStatus.value;
    const severityFilter = DOM.filterReportSeverity ? DOM.filterReportSeverity.value : "";
    try {
        let reports = await api.getReports(filter);
        if (severityFilter) {
            reports = reports.filter(r => r.severity === severityFilter);
        }
        currentFilteredReports = reports;
        renderReportsTimeline(reports);
    } catch (err) {
        console.error("Failed to fetch reports:", err);
    } finally {
        showLoader(false);
    }
}

function renderReportsTimeline(reports) {
    DOM.reportsTimelineContainer.innerHTML = "";
    if (reports.length === 0) {
        DOM.reportsTimelineContainer.innerHTML = `<p class="text-secondary p-4">No faulty reports logged.</p>`;
        return;
    }
    
    reports.forEach(r => {
        const card = document.createElement("div");
        card.className = `report-card status-${r.status}`;
        
        let statusBadgeClass = "badge-warning";
        if (r.status === "Investigating") statusBadgeClass = "badge-primary";
        if (r.status === "Resolved") statusBadgeClass = "badge-success";
        
        let severityBadgeClass = "badge-danger";
        if (r.severity === "Low") severityBadgeClass = "badge-success";
        if (r.severity === "Medium") severityBadgeClass = "badge-warning";
        
        const dateStr = formatDateTime(r.created_at);
        
        let actionHtml = "";
        if ((currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE" || currentUser.role === "FOSS_EXECUTIVE") && r.status !== "Resolved") {
            actionHtml = `
                <div class="report-status-change" style="margin-top: 12px; display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 0.75rem; color: var(--text-secondary);">Update Status:</span>
                    <select class="form-select form-select-sm select-report-status" data-id="${r.id}" style="width: auto; padding: 2px 8px; font-size: 0.75rem;">
                        <option value="Pending" ${r.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Investigating" ${r.status === 'Investigating' ? 'selected' : ''}>Investigating</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </div>
            `;
        }
        
        let showEditBtn = false;
        if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE" || currentUser.role === "FOSS_EXECUTIVE") {
            showEditBtn = true;
        } else if (currentUser.role === "HOSPITAL_MANAGER" && r.reported_by_user_id === currentUser.id) {
            showEditBtn = true;
        }
        
        card.innerHTML = `
            <div class="report-card-header">
                <div class="report-card-title-group">
                    <h5>Asset Alert: ${r.asset.name} (${r.asset.type})</h5>
                    <div class="report-card-subtitle">
                        <span>Serial: <strong>${r.asset.serial_number}</strong></span>
                        <span>•</span>
                        <span>Logged: <strong>${dateStr}</strong></span>
                    </div>
                </div>
                <div class="report-card-actions-group">
                    <span class="badge ${severityBadgeClass}">${r.severity} Severity</span>
                    <span class="badge ${statusBadgeClass}">${r.status}</span>
                    <div class="report-card-chevron">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                    </div>
                </div>
            </div>
            
            <div class="report-card-body">
                <div class="report-details-grid">
                    <div class="report-description-box">
                        <p>${r.description}</p>
                    </div>
                    <div class="report-meta-box">
                        <div class="report-meta-item">
                            <span>Reported By:</span> <strong>${r.reporter.name}</strong>
                        </div>
                        <div class="report-meta-item">
                            <span>Role:</span> <strong>${r.reporter.role.replace("_", " ")}</strong>
                        </div>
                        ${r.resolved_at ? `
                        <div class="report-meta-item" style="color: var(--color-green);">
                            <span>Resolved At:</span> <strong>${formatDateTime(r.resolved_at)}</strong>
                        </div>
                        ` : ''}
                        ${actionHtml}
                        ${showEditBtn ? `
                        <div class="report-meta-item" style="margin-top: 12px; width: 100%;">
                            <button class="btn btn-sm btn-outline-warning btn-edit-report-trigger" data-id="${r.id}" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px;">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                                <span>Edit Report</span>
                            </button>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
        
        // Toggle card expansion on click
        card.addEventListener("click", (e) => {
            if (e.target.closest("select") || e.target.closest("option") || e.target.closest("button")) {
                return;
            }
            
            const isExpanded = card.classList.contains("expanded");
            
            // Collapse all other report cards for a clean accordion style
            DOM.reportsTimelineContainer.querySelectorAll(".report-card").forEach(otherCard => {
                otherCard.classList.remove("expanded");
                const otherBody = otherCard.querySelector(".report-card-body");
                if (otherBody) otherBody.style.maxHeight = null;
            });
            
            const body = card.querySelector(".report-card-body");
            if (!isExpanded) {
                card.classList.add("expanded");
                body.style.maxHeight = body.scrollHeight + "px";
            } else {
                card.classList.remove("expanded");
                body.style.maxHeight = null;
            }
        });
        
        // Bind status updates if select exists
        const select = card.querySelector(".select-report-status");
        if (select) {
            select.addEventListener("change", async (e) => {
                const newStatus = e.target.value;
                showLoader(true);
                try {
                    await api.updateReportStatus(r.id, newStatus);
                    await loadReports();
                    if (currentHospital) {
                        navigateToHospital(currentHospital.id);
                    }
                    if (currentUser.role !== "HOSPITAL_MANAGER") {
                        loadDashboard();
                    }
                } catch (err) {
                    alert("Failed to update report status: " + err.message);
                } finally {
                    showLoader(false);
                }
            });
        }
        
        // Bind Edit Report button trigger click
        const editTrigger = card.querySelector(".btn-edit-report-trigger");
        if (editTrigger) {
            editTrigger.addEventListener("click", (e) => {
                e.stopPropagation(); // prevent accordion toggle
                openEditReportModal(r);
            });
        }
        
        DOM.reportsTimelineContainer.appendChild(card);
    });
}

async function updateFaultBadgeCount() {
    if (!api.isAuthenticated()) return;
    try {
        const pendingReports = await api.getReports("Pending");
        if (pendingReports.length > 0) {
            DOM.faultBadgeCount.textContent = pendingReports.length;
            DOM.faultBadgeCount.classList.remove("hidden");
        } else {
            DOM.faultBadgeCount.classList.add("hidden");
        }
    } catch (err) {
        console.error("Badge poll error:", err);
    }
}

// MODAL CONTROLLERS
function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
}

// REPORT FAULT FORM
function openReportFaultModal(assetId, assetName) {
    DOM.reportAssetId.value = assetId;
    DOM.reportAssetDisplay.value = assetName;
    DOM.reportSeverity.value = "Medium";
    DOM.reportDescription.value = "";
    openModal("modal-report-fault");
}

async function handleReportFaultSubmit(e) {
    e.preventDefault();
    const assetId = parseInt(DOM.reportAssetId.value);
    const severity = DOM.reportSeverity.value;
    const description = DOM.reportDescription.value;
    
    showLoader(true);
    try {
        await api.reportFault({
            asset_id: assetId,
            severity,
            description
        });
        closeModal("modal-report-fault");
        // Reload details to capture updated asset list status
        if (currentHospital) {
            await navigateToHospital(currentHospital.id);
        }
        updateFaultBadgeCount();
    } catch (err) {
        alert("Failed to file faulty notification: " + err.message);
    } finally {
        showLoader(false);
    }
}

// ADD/EDIT ASSET FORM
async function openAssetFormModal(assetId = null, forceInventoryDefault = false) {
    // Populate hospital options dropdown list
    DOM.assetHospital.innerHTML = "";
    showLoader(true);
    try {
        const hospitals = await api.getHospitals();
        allHospitals = hospitals;
        hospitals.forEach(h => {
            const opt = document.createElement("option");
            opt.value = h.id;
            opt.textContent = h.name;
            DOM.assetHospital.appendChild(opt);
        });

        // Hospital Managers are locked to their own hospital in the dropdown
        if (currentUser.role === "HOSPITAL_MANAGER") {
            DOM.assetHospital.value = currentUser.hospital_id;
            DOM.assetHospital.setAttribute("disabled", "true");
        } else {
            DOM.assetHospital.removeAttribute("disabled");
        }

        if (assetId) {
            // Edit mode
            DOM.assetModalTitle.textContent = "Edit IT Asset Configurations";
            const asset = await api.getAsset(assetId);
            DOM.editAssetId.value = asset.id;
            DOM.assetHospital.value = asset.hospital_id;
            DOM.assetType.value = asset.type;
            DOM.assetName.value = asset.name;
            DOM.assetModel.value = asset.model;
            DOM.assetSerial.value = asset.serial_number;
            DOM.assetSerial.setAttribute("disabled", "true"); // serials cannot change
            DOM.assetIp.value = asset.ip_address || "";
            DOM.assetWifi.value = asset.wifi_name || "";
            DOM.assetMac.value = asset.mac_address || "";
            DOM.assetIsInventory.checked = asset.is_inventory;
            DOM.assetSpecsJson.value = asset.details ? JSON.stringify(asset.details, null, 2) : "";
        } else {
            // New Asset mode
            DOM.assetModalTitle.textContent = "Register New IT Asset";
            DOM.editAssetId.value = "";
            DOM.assetHospital.value = currentHospital ? currentHospital.id : (hospitals[0]?.id || "");
            DOM.assetType.value = "CPU";
            DOM.assetName.value = "";
            DOM.assetModel.value = "";
            DOM.assetSerial.value = "";
            DOM.assetSerial.removeAttribute("disabled");
            DOM.assetIp.value = "";
            DOM.assetWifi.value = "";
            DOM.assetMac.value = "";
            DOM.assetIsInventory.checked = forceInventoryDefault;
            DOM.assetSpecsJson.value = "";
        }
        openModal("modal-create-asset");
    } catch (err) {
        alert("Failed to initialize form: " + err.message);
    } finally {
        showLoader(false);
    }
}

async function handleAssetFormSubmit(e) {
    e.preventDefault();
    const id = DOM.editAssetId.value;
    
    // Validate that at least one field is filled
    const nameVal = DOM.assetName.value.trim();
    const modelVal = DOM.assetModel.value.trim();
    const serialVal = DOM.assetSerial.value.trim();
    const ipVal = DOM.assetIp.value.trim();
    const wifiVal = DOM.assetWifi.value.trim();
    const macVal = DOM.assetMac.value.trim();
    const specsVal = DOM.assetSpecsJson.value.trim();
    
    if (!nameVal && !modelVal && !serialVal && !ipVal && !wifiVal && !macVal && !specsVal) {
        alert("Please fill in at least one field to save the asset.");
        return;
    }

    // Parse specs JSON
    let details = null;
    if (specsVal) {
        try {
            details = JSON.parse(specsVal);
        } catch (err) {
            alert("Specs JSON is invalid. Please check formatting.");
            return;
        }
    }
    
    // Get hospital code for prepending to serial number
    const selectedHospital = allHospitals.find(h => h.id == DOM.assetHospital.value);
    const hospitalCode = selectedHospital ? selectedHospital.code : "";
    
    let finalSerial = serialVal;
    if (!id) { // New asset creation
        if (!finalSerial) {
            finalSerial = `${hospitalCode || "CS"}-ASE-${Date.now()}`;
        } else if (hospitalCode && !finalSerial.startsWith(hospitalCode)) {
            finalSerial = `${hospitalCode}-${finalSerial}`;
        }
    }
    
    const finalName = nameVal || `${DOM.assetType.value}-${finalSerial}`;
    const finalModel = modelVal || "Generic";
    
    const payload = {
        name: finalName,
        type: DOM.assetType.value,
        model: finalModel,
        serial_number: finalSerial,
        ip_address: ipVal || null,
        wifi_name: wifiVal || null,
        mac_address: macVal || null,
        is_inventory: DOM.assetIsInventory.checked,
        details
    };
    
    showLoader(true);
    try {
        if (id) {
            // Update
            await api.updateAsset(parseInt(id), payload);
        } else {
            // Create
            payload.hospital_id = parseInt(DOM.assetHospital.value);
            await api.createAsset(payload);
        }
        closeModal("modal-create-asset");
        if (payload.is_inventory) {
            navigateTo("inventory");
        } else {
            navigateTo("assets");
        }
    } catch (err) {
        alert("Failed to save asset: " + err.message);
    } finally {
        showLoader(false);
    }
}

async function handleDeleteAsset(assetId) {
    if (!confirm("Are you sure you want to permanently delete this IT Asset?")) return;
    
    showLoader(true);
    try {
        await api.deleteAsset(parseInt(assetId));
        if (currentView === "inventory") {
            await loadInventoryPage();
        } else if (currentHospital) {
            await renderAssetsPageContent(currentHospital.id);
        }
    } catch (err) {
        alert("Failed to delete asset: " + err.message);
    } finally {
        showLoader(false);
    }
}

// --- REVISION 1 FUNCTIONS ---

// Toggle status filter from chart click
function toggleChartFilter(statusLabel) {
    if (activeChartFilter === statusLabel) {
        activeChartFilter = null; // Toggle off
    } else {
        activeChartFilter = statusLabel; // Toggle on
    }
    applyDashboardFilters();
}

// Apply dashboard filters to hospital cards list
function applyDashboardFilters() {
    let filtered = cachedHospitalsWithStats;
    
    if (activeChartFilter) {
        filtered = filtered.filter(h => {
            if (activeChartFilter === "Working") {
                const working = h.stats.total - h.stats.faulty - h.stats.under_repair - h.stats.replaced;
                return working > 0;
            } else if (activeChartFilter === "Faulty") {
                return h.stats.faulty > 0;
            } else if (activeChartFilter === "Under Repair") {
                return h.stats.under_repair > 0;
            } else if (activeChartFilter === "Replaced") {
                return h.stats.replaced > 0;
            }
            return true;
        });
    }
    
    renderHospitalsList(filtered);
    renderChartFilterBadge();
}

// Render active filter badge above hospital cards
function renderChartFilterBadge() {
    let badgeContainer = document.getElementById("chart-filter-badge-container");
    if (!badgeContainer) {
        badgeContainer = document.createElement("div");
        badgeContainer.id = "chart-filter-badge-container";
        DOM.hospitalsList.parentNode.insertBefore(badgeContainer, DOM.hospitalsList);
    }
    
    if (activeChartFilter) {
        badgeContainer.innerHTML = `
            <div class="active-chart-filter">
                <span>Filtering hospitals with <strong>${activeChartFilter}</strong> assets</span>
                <button type="button" id="btn-clear-chart-filter" title="Clear Filter">
                    <i data-lucide="x-circle" style="width:14px;height:14px;"></i>
                </button>
            </div>
        `;
        
        document.getElementById("btn-clear-chart-filter").addEventListener("click", () => {
            activeChartFilter = null;
            applyDashboardFilters();
        });
        lucide.createIcons();
    } else {
        badgeContainer.innerHTML = "";
    }
}

// Switch registration modal tabs (Hospital vs Job Roles)
function switchRegisterTab(tabName) {
    activeRegisterTab = tabName;
    
    if (tabName === "hospital") {
        DOM.tabRegisterHospital.classList.add("active");
        DOM.tabRegisterRoles.classList.remove("active");
        DOM.sectionRegisterHospital.classList.remove("hidden");
        DOM.sectionRegisterRoles.classList.add("hidden");
        
        DOM.hospitalName.setAttribute("required", "true");
        DOM.registerName.removeAttribute("required");
    } else {
        DOM.tabRegisterHospital.classList.remove("active");
        DOM.tabRegisterRoles.classList.add("active");
        DOM.sectionRegisterHospital.classList.add("hidden");
        DOM.sectionRegisterRoles.classList.remove("hidden");
        
        DOM.hospitalName.removeAttribute("required");
        DOM.registerName.setAttribute("required", "true");
    }
}

// Create Hospital / User registration Submit handler
async function handleCreateHospitalSubmit(e) {
    e.preventDefault();
    const successDiv = document.getElementById("register-hospital-success");
    const errorDiv = document.getElementById("register-hospital-error");
    
    if (successDiv) successDiv.classList.add("hidden");
    if (errorDiv) errorDiv.classList.add("hidden");
    
    const isHospitalTab = activeRegisterTab === "hospital";
    const role = isHospitalTab ? "HOSPITAL_MANAGER" : DOM.registerRole.value;
    const name = isHospitalTab ? "" : DOM.registerName.value.trim();
    const email = DOM.hospitalEmail.value.trim();
    const password = DOM.hospitalPassword.value;
    
    showLoader(true);
    try {
        if (isHospitalTab) {
            const code = "";
            const hName = DOM.hospitalName.value.trim();
            
            const payload = {
                name: hName,
                code,
                address: DOM.hospitalAddress.value || null,
                phone: DOM.hospitalPhone.value || null,
                operator_name: DOM.hospitalOperator.value || null,
                coordinator_name: DOM.hospitalCoordinatorName.value || null,
                coordinator_number: DOM.hospitalCoordinatorNumber.value || null,
                email,
                password
            };
            await api.createHospital(payload);
        } else {
            // Register global user directly
            const payload = {
                name,
                email,
                password,
                role,
                hospital_id: null
            };
            await api.registerUser(payload);
        }
        
        // Reset form inputs
        DOM.registerName.value = "";
        DOM.hospitalName.value = "";
        DOM.hospitalCode.value = "Autogenerated";
        DOM.hospitalAddress.value = "";
        DOM.hospitalPhone.value = "";
        DOM.hospitalOperator.value = "";
        DOM.hospitalCoordinatorName.value = "";
        DOM.hospitalCoordinatorNumber.value = "";
        DOM.hospitalEmail.value = "";
        DOM.hospitalPassword.value = "";
        DOM.registerRole.value = "FOSS_EXECUTIVE";
        
        // Switch back to hospital tab
        switchRegisterTab("hospital");
        closeModal("modal-create-hospital");
        
        const successMsg = isHospitalTab 
            ? "Hospital and Manager account registered successfully!" 
            : "Executive user account registered successfully!";
            
        if (api.isAuthenticated()) {
            // Logged in as Admin/IT - just reload dashboard
            alert(successMsg);
            await loadDashboard();
        } else {
            // Public sign-up - redirect to login page with auto-fill
            DOM.loginEmail.value = email;
            DOM.loginPassword.value = "";
            
            DOM.loginError.textContent = successMsg + " Please log in.";
            DOM.loginError.className = "alert alert-success"; // Green alert style
            DOM.loginError.classList.remove("hidden");
            
            // Revert alert class back to alert-danger on form submit or input focus
            DOM.loginEmail.addEventListener("focus", () => {
                DOM.loginError.classList.add("hidden");
                DOM.loginError.className = "alert alert-danger";
            }, { once: true });
        }
    } catch (err) {
        if (errorDiv) {
            errorDiv.textContent = "Registration failed: " + err.message;
            errorDiv.classList.remove("hidden");
        } else {
            alert("Failed to register: " + err.message);
        }
    } finally {
        showLoader(false);
    }
}

// Open profile settings modal
function openProfileModal() {
    DOM.profileError.classList.add("hidden");
    DOM.profileSuccess.classList.add("hidden");
    DOM.profileName.value = currentUser.name;
    DOM.profileEmail.value = currentUser.email;
    DOM.profilePassword.value = "";
    openModal("modal-edit-profile");
}

// Profile update Submit handler
async function handleEditProfileSubmit(e) {
    e.preventDefault();
    DOM.profileError.classList.add("hidden");
    DOM.profileSuccess.classList.add("hidden");
    
    const payload = {
        name: DOM.profileName.value,
        email: DOM.profileEmail.value
    };
    
    if (DOM.profilePassword.value) {
        payload.password = DOM.profilePassword.value;
    }
    
    showLoader(true);
    try {
        const updatedUser = await api.updateProfile(payload);
        const emailChanged = updatedUser.email !== currentUser.email;
        
        await fetchUserProfile(); // Refresh profile header
        
        if (emailChanged) {
            alert("Email updated successfully. Please sign in again with your new email address.");
            logoutUser();
        } else {
            DOM.profileSuccess.textContent = "Profile updated successfully!";
            DOM.profileSuccess.classList.remove("hidden");
            setTimeout(() => {
                closeModal("modal-edit-profile");
                DOM.profileSuccess.classList.add("hidden");
            }, 1500);
        }
    } catch (err) {
        DOM.profileError.textContent = err.message;
        DOM.profileError.classList.remove("hidden");
    } finally {
        showLoader(false);
    }
}

// --- NEW UTILITY AND HANDLER FUNCTIONS ---

// Date Formatter helper for regional timezone and date/month/year format
function formatDateTime(dateVal) {
    if (!dateVal) return "N/A";
    let date;
    if (typeof dateVal === "string") {
        let parsedStr = dateVal;
        // Append Z if naive format from database to treat as UTC
        if (!parsedStr.endsWith("Z") && !parsedStr.includes("+") && !parsedStr.match(/-\d{2}:\d{2}$/)) {
            parsedStr += "Z";
        }
        date = new Date(parsedStr);
    } else {
        date = new Date(dateVal);
    }
    
    if (isNaN(date.getTime())) return dateVal;
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strTime = `${String(hours).padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;
    
    return `${day}/${month}/${year}, ${strTime}`;
}

// Open Edit Report Modal
async function openEditReportModal(report) {
    DOM.editReportId.value = report.id;
    DOM.editReportAssetDisplay.value = `${report.asset.name} (${report.asset.type})`;
    DOM.editReportSeverity.value = report.severity;
    DOM.editReportDescription.value = report.description;
    
    if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE") {
        DOM.editReportStatusGroup.classList.remove("hidden");
        DOM.editReportStatus.value = report.status;
    } else {
        DOM.editReportStatusGroup.classList.add("hidden");
    }
    
    openModal("modal-edit-report");
}

// Handle Edit Report Form Submit
async function handleEditReportSubmit(e) {
    e.preventDefault();
    const id = parseInt(DOM.editReportId.value);
    const severity = DOM.editReportSeverity.value;
    const description = DOM.editReportDescription.value;
    
    const payload = {
        severity,
        description
    };
    
    if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE") {
        payload.status = DOM.editReportStatus.value;
    }
    
    showLoader(true);
    try {
        await api.updateReport(id, payload);
        closeModal("modal-edit-report");
        await loadReports();
        if (currentHospital) {
            await navigateToHospital(currentHospital.id);
        }
        if (currentUser.role !== "HOSPITAL_MANAGER") {
            loadDashboard();
        }
        updateFaultBadgeCount();
    } catch (err) {
        alert("Failed to update report: " + err.message);
    } finally {
        showLoader(false);
    }
}

const SPEC_TEMPLATES = {
    CPU: { RAM: "16 GB", Storage: "512 GB NVMe SSD", Processor: "Intel Core i7-12700", OS: "Windows 11 Pro" },
    Laptop: { RAM: "16 GB", Storage: "512 GB SSD", Processor: "Intel Core i5-1145G7", OS: "Windows 11 Pro" },
    Computer: { RAM: "32 GB", Storage: "1 TB NVMe SSD", Processor: "AMD Ryzen 7 5700X", OS: "Windows 11 Pro" },
    Router: { Ports: "4", Bandwidth: "1 Gbps", Standard: "Wi-Fi 6" },
    Switch: { Ports: "24", Speed: "1 Gbps", PoE: "Yes" },
    Printer: { Type: "Laser Monochrome", Max_Speed: "40 ppm", Connection: "Ethernet/Wi-Fi" },
    UPS: { Capacity: "1500 VA", Runtime: "10 mins (full load)", Form_Factor: "Tower" },
    Screen: { Resolution: "1920x1080 (FHD)", Refresh_Rate: "75 Hz", Inputs: ["HDMI", "DP"] }
};

// Handle Loading Specifications JSON template based on selected Type
function handleLoadSpecTemplate(e) {
    e.preventDefault();
    const type = DOM.assetType.value;
    const template = SPEC_TEMPLATES[type] || {};
    DOM.assetSpecsJson.value = JSON.stringify(template, null, 2);
}

// Open Edit Hospital Modal
function openEditHospitalModal() {
    if (!currentHospital) return;
    DOM.editHospitalId.value = currentHospital.id;
    DOM.editHospitalName.value = currentHospital.name;
    DOM.editHospitalCode.value = currentHospital.code;
    DOM.editHospitalAddress.value = currentHospital.address || "";
    DOM.editHospitalPhone.value = currentHospital.phone || "";
    DOM.editHospitalOperator.value = currentHospital.operator_name || "";
    DOM.editHospitalCoordinatorName.value = currentHospital.coordinator_name || "";
    DOM.editHospitalCoordinatorNumber.value = currentHospital.coordinator_number || "";
    openModal("modal-edit-hospital");
}

// Handle Edit Hospital Submit
async function handleEditHospitalSubmit(e) {
    e.preventDefault();
    const id = parseInt(DOM.editHospitalId.value);
    const payload = {
        name: DOM.editHospitalName.value,
        code: DOM.editHospitalCode.value,
        address: DOM.editHospitalAddress.value || null,
        phone: DOM.editHospitalPhone.value || null,
        operator_name: DOM.editHospitalOperator.value || null,
        coordinator_name: DOM.editHospitalCoordinatorName.value || null,
        coordinator_number: DOM.editHospitalCoordinatorNumber.value || null
    };
    
    showLoader(true);
    try {
        await api.updateHospital(id, payload);
        closeModal("modal-edit-hospital");
        // Refresh detail view
        await navigateToHospital(id);
        if (currentUser.role !== "HOSPITAL_MANAGER") {
            await loadDashboard();
        }
    } catch (err) {
        alert("Failed to update hospital details: " + err.message);
    } finally {
        showLoader(false);
    }
}

// --- HOSPITAL INVENTORY VIEW FUNCTIONS ---

async function loadInventoryPage() {
    showLoader(true);
    try {
        // Show add spare asset button for all roles
        DOM.btnAddInventoryAsset.classList.remove("hidden");

        if (currentUser.role === "HOSPITAL_MANAGER") {
            DOM.inventoryHospitalSelectorGroup.classList.add("hidden");
            inventoryHospital = await api.getHospitalDetail(currentUser.hospital_id);
            DOM.inventoryTitle.textContent = `${inventoryHospital.name} - Inventory Store`;
            renderInventoryTable();
        } else {
            // ADMIN or IT_EXECUTIVE
            DOM.inventoryHospitalSelectorGroup.classList.remove("hidden");
            allHospitals = await api.getHospitals();
            
            // Populate dropdown
            DOM.inventoryHospitalSelect.innerHTML = "";
            allHospitals.forEach(h => {
                const opt = document.createElement("option");
                opt.value = h.id;
                opt.textContent = h.name;
                DOM.inventoryHospitalSelect.appendChild(opt);
            });
            
            // Default select
            let selectedId = allHospitals[0]?.id;
            if (inventoryHospital && allHospitals.some(h => h.id === inventoryHospital.id)) {
                selectedId = inventoryHospital.id;
            }
            
            if (selectedId) {
                DOM.inventoryHospitalSelect.value = selectedId;
                inventoryHospital = await api.getHospitalDetail(selectedId);
                DOM.inventoryTitle.textContent = `${inventoryHospital.name} - Inventory Store`;
                renderInventoryTable();
            } else {
                DOM.inventoryAssetsTableBody.innerHTML = `
                    <tr>
                        <td colspan="6" style="text-align: center; padding: 30px;" class="text-secondary">
                            No hospitals registered yet.
                        </td>
                    </tr>
                `;
            }
        }
    } catch (err) {
        console.error("Failed to load inventory:", err);
    } finally {
        showLoader(false);
        lucide.createIcons();
    }
}

async function handleInventoryHospitalChange(e) {
    const selectedId = parseInt(e.target.value);
    if (!selectedId) return;
    showLoader(true);
    try {
        inventoryHospital = await api.getHospitalDetail(selectedId);
        DOM.inventoryTitle.textContent = `${inventoryHospital.name} - Inventory Store`;
        renderInventoryTable();
    } catch (err) {
        console.error("Failed to fetch hospital inventory details:", err);
    } finally {
        showLoader(false);
    }
}

function renderInventoryTable() {
    if (!inventoryHospital) return;
    
    DOM.inventoryAssetsTableBody.innerHTML = "";
    
    const searchQuery = DOM.inventoryAssetSearch.value.toLowerCase();
    const typeFilter = DOM.filterInventoryAssetType.value;
    const statusFilter = DOM.filterInventoryAssetStatus.value;
    
    const filteredAssets = inventoryHospital.assets.filter(asset => {
        const matchesSearch = asset.name.toLowerCase().includes(searchQuery) ||
                             asset.model.toLowerCase().includes(searchQuery) ||
                             asset.serial_number.toLowerCase().includes(searchQuery);
        
        const matchesType = !typeFilter || asset.type === typeFilter;
        const matchesStatus = !statusFilter || asset.status === statusFilter;
        const isInventory = asset.is_inventory; // Render stored inventory items only
        
        return matchesSearch && matchesType && matchesStatus && isInventory;
    });

    if (filteredAssets.length === 0) {
        DOM.inventoryAssetsTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 30px;" class="text-secondary">
                    No spare/stored assets found matching current filters.
                </td>
            </tr>
        `;
        return;
    }
    
    filteredAssets.forEach(asset => {
        const tr = document.createElement("tr");
        
        let statusClass = "status-working";
        let statusText = "Working";
        if (asset.status === "Faulty") {
            statusClass = "status-faulty";
            statusText = "Faulty";
        } else if (asset.status === "Under_Repair") {
            statusClass = "status-repair";
            statusText = "Under Repair";
        } else if (asset.status === "Replaced") {
            statusClass = "status-replaced";
            statusText = "Replaced";
        }
        
        // Construct action items based on user roles
        let actionButtons = `
            <button class="btn btn-xs btn-outline-info btn-view-specs" data-id="${asset.id}">View</button>
        `;
        
        if (currentUser.role === "HOSPITAL_MANAGER" && asset.status !== "Faulty") {
            actionButtons += `
                <button class="btn btn-xs btn-outline-danger btn-report-fault" data-id="${asset.id}" data-name="${asset.name}">Report Fault</button>
            `;
        }
        
        if (currentUser.role === "ADMIN" || currentUser.role === "IT_EXECUTIVE" || currentUser.role === "HOSPITAL_MANAGER") {
            actionButtons += `
                <button class="btn btn-xs btn-outline-warning btn-edit-asset" data-id="${asset.id}">Edit</button>
            `;
        }
        
        if (currentUser.role === "ADMIN" || currentUser.role === "HOSPITAL_MANAGER") {
            actionButtons += `
                <button class="btn btn-xs btn-outline-danger btn-delete-asset" data-id="${asset.id}">Delete</button>
            `;
        }

        tr.innerHTML = `
            <td><strong>${asset.name}</strong></td>
            <td><span class="badge badge-primary">${asset.type}</span></td>
            <td>${asset.model}</td>
            <td><code>${asset.serial_number}</code></td>
            <td>
                <span class="status-pill ${statusClass}">
                    <span class="status-dot-pulse"></span>
                    ${statusText}
                </span>
            </td>
            <td>
                <div class="table-actions">
                    ${actionButtons}
                </div>
            </td>
        `;
        
        DOM.inventoryAssetsTableBody.appendChild(tr);
    });
    
    // Bind actions on dynamically rendered rows
    DOM.inventoryAssetsTableBody.querySelectorAll(".btn-view-specs").forEach(btn => {
        btn.addEventListener("click", () => showAssetDetailModal(btn.getAttribute("data-id")));
    });
    DOM.inventoryAssetsTableBody.querySelectorAll(".btn-report-fault").forEach(btn => {
        btn.addEventListener("click", () => openReportFaultModal(btn.getAttribute("data-id"), btn.getAttribute("data-name")));
    });
    DOM.inventoryAssetsTableBody.querySelectorAll(".btn-edit-asset").forEach(btn => {
        btn.addEventListener("click", () => openAssetFormModal(btn.getAttribute("data-id")));
    });
    DOM.inventoryAssetsTableBody.querySelectorAll(".btn-delete-asset").forEach(btn => {
        btn.addEventListener("click", () => handleDeleteAsset(btn.getAttribute("data-id")));
    });

    lucide.createIcons();
}

async function handleDeleteHospitalSubmit(e) {
    e.preventDefault();
    if (!currentHospital) return;
    
    if (!confirm(`WARNING: Are you sure you want to permanently delete hospital "${currentHospital.name}"? This action is irreversible and will delete all associated assets and users.`)) {
        return;
    }
    
    showLoader(true);
    try {
        await api.deleteHospital(currentHospital.id);
        navigateTo("dashboard");
    } catch (err) {
        alert("Failed to delete hospital: " + err.message);
    } finally {
        showLoader(false);
    }
}

// --- WIFI DETAILS PANEL FUNCTIONS ---

let cachedWifiDetails = [];

async function loadWifiPage() {
    showLoader(true);
    try {
        allHospitals = await api.getHospitals();
        
        // Populate dropdown
        DOM.wifiHospitalSelect.innerHTML = "";
        allHospitals.forEach(h => {
            const opt = document.createElement("option");
            opt.value = h.id;
            opt.textContent = h.name;
            DOM.wifiHospitalSelect.appendChild(opt);
        });
        
        // Default select
        let selectedId = allHospitals[0]?.id;
        if (currentHospital && allHospitals.some(h => h.id === currentHospital.id)) {
            selectedId = currentHospital.id;
        }
        
        if (selectedId) {
            DOM.wifiHospitalSelect.value = selectedId;
            await renderWifiPageContent(selectedId);
        } else {
            DOM.wifiTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 30px;" class="text-secondary">
                        No hospitals registered yet.
                    </td>
                </tr>
            `;
        }
    } catch (err) {
        console.error("Failed to load wifi page:", err);
    } finally {
        showLoader(false);
        lucide.createIcons();
    }
}

async function handleWifiHospitalChange() {
    const hospitalId = parseInt(DOM.wifiHospitalSelect.value);
    showLoader(true);
    try {
        await renderWifiPageContent(hospitalId);
    } catch (err) {
        console.error("Failed to change wifi hospital:", err);
    } finally {
        showLoader(false);
    }
}

async function renderWifiPageContent(hospitalId) {
    DOM.wifiTableBody.innerHTML = "";
    
    // Check permission
    const isFossExec = currentUser.role === "FOSS_EXECUTIVE";
    const isITExec = currentUser.role === "IT_EXECUTIVE" || currentUser.role === "ADMIN";
    const hasWifiAccess = isFossExec || isITExec;
    
    // Hide panel Add button as it is now in the top navbar
    if (DOM.btnAddWifi) DOM.btnAddWifi.classList.add("hidden");
    
    if (hasWifiAccess) {
        DOM.wifiActionsHeader.classList.remove("hidden");
    } else {
        DOM.wifiActionsHeader.classList.add("hidden");
    }
    
    try {
        const wifiDetails = await api.getWifiDetails(hospitalId);
        cachedWifiDetails = wifiDetails;
        
        if (wifiDetails.length === 0) {
            DOM.wifiTableBody.innerHTML = `
                <tr>
                    <td colspan="${hasWifiAccess ? 7 : 6}" style="text-align: center; padding: 30px;" class="text-secondary">
                        No Wi-Fi connectivity details registered for this hospital.
                    </td>
                </tr>
            `;
            return;
        }
        
        wifiDetails.forEach(w => {
            const tr = document.createElement("tr");
            
            let actionButtons = "";
            if (hasWifiAccess) {
                let buttons = `<button class="btn btn-xs btn-outline-warning btn-edit-wifi" data-id="${w.id}">Edit</button>`;
                if (isITExec) {
                    buttons += ` <button class="btn btn-xs btn-outline-danger btn-delete-wifi" data-id="${w.id}">Delete</button>`;
                }
                actionButtons = `<div class="table-actions">${buttons}</div>`;
            }
            
            tr.innerHTML = `
                <td><strong>${w.vendor_name}</strong></td>
                <td>${w.plan}</td>
                <td><code>${w.vendor_number}</code></td>
                <td><code>${w.account_number}</code></td>
                <td>${w.recharge_start_date}</td>
                <td>${w.recharge_end_date}</td>
                ${hasWifiAccess ? `<td>${actionButtons}</td>` : ""}
            `;
            
            DOM.wifiTableBody.appendChild(tr);
        });
        
        // Bind dynamic buttons
        if (hasWifiAccess) {
            DOM.wifiTableBody.querySelectorAll(".btn-edit-wifi").forEach(btn => {
                btn.addEventListener("click", () => {
                    const wifiId = parseInt(btn.getAttribute("data-id"));
                    const record = cachedWifiDetails.find(w => w.id === wifiId);
                    openWifiFormModal(record);
                });
            });
            DOM.wifiTableBody.querySelectorAll(".btn-delete-wifi").forEach(btn => {
                btn.addEventListener("click", () => {
                    const wifiId = parseInt(btn.getAttribute("data-id"));
                    handleDeleteWifi(wifiId);
                });
            });
        }
        
        lucide.createIcons();
    } catch (err) {
        console.error("Failed to render wifi details:", err);
        DOM.wifiTableBody.innerHTML = `
            <tr>
                <td colspan="${hasWifiAccess ? 7 : 6}" style="text-align: center; padding: 30px; color: var(--color-red);">
                    Failed to fetch details: ${err.message}
                </td>
            </tr>
        `;
    }
}

function openWifiFormModal(wifiRecord = null) {
    if (wifiRecord) {
        DOM.wifiModalTitle.textContent = "Edit Wi-Fi Details";
        DOM.editWifiId.value = wifiRecord.id;
        DOM.wifiVendorName.value = wifiRecord.vendor_name;
        DOM.wifiPlan.value = wifiRecord.plan;
        DOM.wifiVendorNumber.value = wifiRecord.vendor_number;
        DOM.wifiAccountNumber.value = wifiRecord.account_number;
        DOM.wifiStartDate.value = wifiRecord.recharge_start_date;
        DOM.wifiEndDate.value = wifiRecord.recharge_end_date;
    } else {
        DOM.wifiModalTitle.textContent = "Register Wi-Fi Details";
        DOM.editWifiId.value = "";
        DOM.wifiVendorName.value = "";
        DOM.wifiPlan.value = "";
        DOM.wifiVendorNumber.value = "";
        DOM.wifiAccountNumber.value = "";
        DOM.wifiStartDate.value = "";
        DOM.wifiEndDate.value = "";
    }
    openModal("modal-create-wifi");
}

async function handleWifiFormSubmit(e) {
    e.preventDefault();
    const id = DOM.editWifiId.value;
    const hospitalId = parseInt(DOM.wifiHospitalSelect.value);
    
    const payload = {
        vendor_name: DOM.wifiVendorName.value.trim(),
        plan: DOM.wifiPlan.value.trim(),
        vendor_number: DOM.wifiVendorNumber.value.trim(),
        account_number: DOM.wifiAccountNumber.value.trim(),
        recharge_start_date: DOM.wifiStartDate.value,
        recharge_end_date: DOM.wifiEndDate.value
    };
    
    showLoader(true);
    try {
        if (id) {
            await api.updateWifiDetails(parseInt(id), payload);
        } else {
            payload.hospital_id = hospitalId;
            await api.createWifiDetails(payload);
        }
        closeModal("modal-create-wifi");
        await renderWifiPageContent(hospitalId);
    } catch (err) {
        alert("Failed to save wifi details: " + err.message);
    } finally {
        showLoader(false);
    }
}

async function handleDeleteWifi(wifiId) {
    if (!confirm("Are you sure you want to permanently delete this Wi-Fi configuration details?")) return;
    
    const hospitalId = parseInt(DOM.wifiHospitalSelect.value);
    showLoader(true);
    try {
        await api.deleteWifiDetails(wifiId);
        await renderWifiPageContent(hospitalId);
    } catch (err) {
        alert("Failed to delete wifi details: " + err.message);
    } finally {
        showLoader(false);
    }
}

// --- EXPORT FAULT REPORTS FUNCTIONS ---

function exportReportsToWord() {
    if (!currentFilteredReports || currentFilteredReports.length === 0) {
        alert("No reports to download.");
        return;
    }
    
    let html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
        <title>Fault Reports Log</title>
        <!--[if gte mso 9]>
        <xml>
            <w:WordDocument>
                <w:View>Print</w:View>
                <w:Zoom>100</w:Zoom>
            </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333333; margin: 40px; }
            h1 { color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-bottom: 20px; font-size: 24px; }
            .meta { font-size: 12px; color: #666666; margin-bottom: 30px; }
            .report-card { border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px; margin-bottom: 20px; page-break-inside: avoid; background-color: #f8fafc; }
            .report-header { border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 12px; }
            .title { font-weight: bold; color: #0f172a; font-size: 16px; margin: 0; }
            .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; color: #ffffff; text-transform: uppercase; margin-right: 6px; }
            .badge-low { background-color: #10b981; }
            .badge-medium { background-color: #f59e0b; color: #333333; }
            .badge-high { background-color: #ef4444; }
            .badge-critical { background-color: #7f1d1d; }
            .badge-pending { background-color: #f59e0b; color: #333333; }
            .badge-investigating { background-color: #3b82f6; }
            .badge-resolved { background-color: #10b981; }
            .details-grid { display: table; width: 100%; margin-top: 10px; }
            .grid-row { display: table-row; }
            .grid-cell { display: table-cell; padding: 4px 8px; font-size: 13px; }
            .label { font-weight: bold; color: #475569; width: 120px; }
            .desc-box { background-color: #ffffff; border: 1px dashed #cbd5e1; padding: 12px; border-radius: 4px; font-style: italic; margin-top: 10px; font-size: 13px; color: #334155; }
        </style>
    </head>
    <body>
        <h1>CS's Creative Solutions - Fault Reports Log</h1>
        <div class="meta">
            Generated on: ${new Date().toLocaleString()}<br>
            Total Reports: ${currentFilteredReports.length}<br>
            Filtered by: Status [${DOM.filterReportStatus.value || 'All'}], Severity [${DOM.filterReportSeverity.value || 'All'}]
        </div>
    `;
    
    currentFilteredReports.forEach(r => {
        const severityClass = `badge-${r.severity.toLowerCase()}`;
        const statusClass = `badge-${r.status.toLowerCase()}`;
        const dateStr = formatDateTime(r.created_at);
        
        html += `
        <div class="report-card">
            <div class="report-header">
                <p class="title">Asset Alert: ${r.asset.name} (${r.asset.type})</p>
                <span class="badge ${severityClass}">${r.severity} Severity</span>
                <span class="badge ${statusClass}">${r.status}</span>
            </div>
            <div class="details-grid">
                <div class="grid-row">
                    <div class="grid-cell label">Serial Number:</div>
                    <div class="grid-cell">${r.asset.serial_number}</div>
                </div>
                <div class="grid-row">
                    <div class="grid-cell label">Logged Date:</div>
                    <div class="grid-cell">${dateStr}</div>
                </div>
                <div class="grid-row">
                    <div class="grid-cell label">Reported By:</div>
                    <div class="grid-cell">${r.reporter.name} (${r.reporter.role.replace('_', ' ')})</div>
                </div>
                ${r.resolved_at ? `
                <div class="grid-row">
                    <div class="grid-cell label">Resolved At:</div>
                    <div class="grid-cell">${formatDateTime(r.resolved_at)}</div>
                </div>
                ` : ''}
            </div>
            <div class="desc-box">
                <strong>Description:</strong><br>
                ${r.description}
            </div>
        </div>
        `;
    });
    
    html += `
    </body>
    </html>
    `;
    
    const blob = new Blob(['\ufeff' + html], {
        type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fault_reports_${new Date().toISOString().slice(0,10)}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function exportReportsToPDF() {
    if (!currentFilteredReports || currentFilteredReports.length === 0) {
        alert("No reports to download.");
        return;
    }
    
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
        alert("Pop-up blocker is preventing download. Please allow popups for this site.");
        return;
    }
    
    let html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Fault Reports Log</title>
        <style>
            @media print {
                body { margin: 1.5cm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                .no-print { display: none; }
            }
            body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.5; color: #1e293b; background-color: #ffffff; padding: 20px; }
            .header-container { border-bottom: 2px solid #3b82f6; padding-bottom: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
            h1 { color: #1e3a8a; margin: 0; font-size: 24px; }
            .meta { font-size: 12px; color: #64748b; line-height: 1.6; }
            .report-card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin-bottom: 20px; page-break-inside: avoid; background-color: #f8fafc; }
            .report-header { display: flex; justify-content: space-between; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 12px; align-items: center; }
            .title { font-weight: bold; color: #0f172a; font-size: 15px; margin: 0; }
            .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 10px; font-weight: bold; color: #ffffff; text-transform: uppercase; margin-left: 6px; }
            .badge-low { background-color: #10b981; }
            .badge-medium { background-color: #f59e0b; color: #1e293b; }
            .badge-high { background-color: #ef4444; }
            .badge-critical { background-color: #7f1d1d; }
            .badge-pending { background-color: #f59e0b; color: #1e293b; }
            .badge-investigating { background-color: #3b82f6; }
            .badge-resolved { background-color: #10b981; }
            .details-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 10px; }
            .meta-item { font-size: 13px; color: #334155; }
            .meta-item span { font-weight: 600; color: #64748b; }
            .desc-box { background-color: #ffffff; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; margin-top: 12px; font-size: 13px; color: #334155; }
            .desc-box strong { color: #0f172a; display: block; margin-bottom: 4px; }
        </style>
    </head>
    <body>
        <div class="header-container">
            <div>
                <h1>CS's Creative Solutions</h1>
                <div class="meta" style="margin-top: 4px;">Fault Reports Log & Notifications</div>
            </div>
            <div class="meta" style="text-align: right;">
                Generated: ${new Date().toLocaleString()}<br>
                Total Reports: ${currentFilteredReports.length}<br>
                Filters: Status [${DOM.filterReportStatus.value || 'All'}], Severity [${DOM.filterReportSeverity.value || 'All'}]
            </div>
        </div>
    `;
    
    currentFilteredReports.forEach(r => {
        const severityClass = `badge-${r.severity.toLowerCase()}`;
        const statusClass = `badge-${r.status.toLowerCase()}`;
        const dateStr = formatDateTime(r.created_at);
        
        html += `
        <div class="report-card">
            <div class="report-header">
                <div class="title">Asset Alert: ${r.asset.name} (${r.asset.type})</div>
                <div>
                    <span class="badge ${severityClass}">${r.severity} Severity</span>
                    <span class="badge ${statusClass}">${r.status}</span>
                </div>
            </div>
            <div class="details-grid">
                <div class="meta-item"><span>Serial:</span> ${r.asset.serial_number}</div>
                <div class="meta-item"><span>Logged:</span> ${dateStr}</div>
                <div class="meta-item"><span>Reporter:</span> ${r.reporter.name} (${r.reporter.role.replace('_', ' ')})</div>
                ${r.resolved_at ? `<div class="meta-item"><span>Resolved:</span> ${formatDateTime(r.resolved_at)}</div>` : ''}
            </div>
            <div class="desc-box">
                <strong>Description:</strong>
                ${r.description}
            </div>
        </div>
        `;
    });
    
    html += `
        <script>
            window.onload = function() {
                window.print();
                setTimeout(function() { window.close(); }, 500);
            };
        <\/script>
    </body>
    </html>
    `;
    
    printWindow.document.write(html);
    printWindow.document.close();
}

// --- USER MANAGEMENT FUNCTIONS ---

let cachedUsers = [];

async function loadUsersPage() {
    showLoader(true);
    try {
        const users = await api.getUsers();
        cachedUsers = users;
        renderUsersTable(users);
    } catch (err) {
        alert("Failed to load users: " + err.message);
    } finally {
        showLoader(false);
    }
}

function renderUsersTable(users) {
    DOM.usersTableBody.innerHTML = "";
    if (users.length === 0) {
        DOM.usersTableBody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; padding: 30px;" class="text-secondary">
                    No users registered in the system.
                </td>
            </tr>
        `;
        return;
    }

    users.forEach(u => {
        const tr = document.createElement("tr");
        
        let designation = u.role.replace("_", " ");
        let hospitalScope = "All Hospitals";
        
        if (u.role === "ADMIN") {
            designation = "System Administrator";
            hospitalScope = "Corporate (All Scope)";
        } else if (u.role === "IT_EXECUTIVE") {
            designation = "IT Lead Executive";
            hospitalScope = "Corporate (All Scope)";
        } else if (u.role === "FOSS_EXECUTIVE") {
            designation = "FOSS Lead Executive";
            hospitalScope = "Corporate (All Scope)";
        } else if (u.role === "HOSPITAL_MANAGER") {
            designation = "Hospital Manager";
            hospitalScope = u.hospital ? u.hospital.name : "Unassigned Hospital";
        }
        
        tr.innerHTML = `
            <td>
                <div style="font-weight: 600; color: var(--text-primary);">${u.name}</div>
                <div style="font-size: 0.8125rem; color: var(--text-secondary); margin-top: 2px;">${u.email}</div>
            </td>
            <td>
                <div style="font-weight: 500;">${designation}</div>
                <div style="font-size: 0.8125rem; color: var(--text-secondary); margin-top: 2px;">${hospitalScope}</div>
            </td>
            <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <input type="password" class="form-control form-control-sm user-password-input" data-id="${u.id}" value="${u.password_plain || ''}" style="width: 150px; background: rgba(255,255,255,0.02); border-color: rgba(255,255,255,0.1); color: var(--text-primary); padding: 4px 8px; font-size: 0.85rem;" readonly>
                    <button class="btn btn-icon btn-xs btn-toggle-user-password" data-id="${u.id}" title="Show/Hide Password" style="padding: 4px 8px;">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="eye-icon"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                    <button class="btn btn-xs btn-outline-warning btn-edit-user-password" data-id="${u.id}">Edit</button>
                    <button class="btn btn-xs btn-outline-success btn-save-user-password hidden" data-id="${u.id}">Save</button>
                </div>
            </td>
            <td style="text-align: right; padding-right: 24px;">
                <button class="btn btn-icon btn-icon-danger btn-delete-user" data-id="${u.id}" title="Delete User">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
            </td>
        `;
        
        const btnToggle = tr.querySelector(".btn-toggle-user-password");
        const btnEdit = tr.querySelector(".btn-edit-user-password");
        const btnSave = tr.querySelector(".btn-save-user-password");
        const btnDelete = tr.querySelector(".btn-delete-user");
        const passwordInput = tr.querySelector(".user-password-input");
        
        btnToggle.addEventListener("click", () => {
            if (passwordInput.type === "password") {
                passwordInput.type = "text";
            } else {
                passwordInput.type = "password";
            }
        });
        
        btnEdit.addEventListener("click", () => {
            passwordInput.removeAttribute("readonly");
            passwordInput.type = "text";
            passwordInput.focus();
            btnEdit.classList.add("hidden");
            btnSave.classList.remove("hidden");
        });
        
        btnSave.addEventListener("click", async () => {
            const newPassword = passwordInput.value.trim();
            if (!newPassword) {
                alert("Password cannot be blank.");
                return;
            }
            
            showLoader(true);
            try {
                await api.updateUserPassword(u.id, newPassword);
                passwordInput.setAttribute("readonly", "true");
                passwordInput.type = "password";
                btnSave.classList.add("hidden");
                btnEdit.classList.remove("hidden");
                
                u.password_plain = newPassword;
            } catch (err) {
                alert("Failed to update user password: " + err.message);
            } finally {
                showLoader(false);
            }
        });
        
        btnDelete.addEventListener("click", async () => {
            if (!confirm(`Are you sure you want to permanently delete user "${u.name}" (${u.email})?`)) return;
            
            showLoader(true);
            try {
                await api.deleteUser(u.id);
                tr.remove();
                cachedUsers = cachedUsers.filter(usr => usr.id !== u.id);
            } catch (err) {
                alert("Failed to delete user: " + err.message);
            } finally {
                showLoader(false);
            }
        });
        
        DOM.usersTableBody.appendChild(tr);
    });
}
