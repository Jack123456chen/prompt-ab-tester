# Prompt A/B Tester - Project TODO

## Core Features

### Database & Backend
- [x] Design database schema for test records and results
- [x] Implement LLM invocation helper with error handling
- [x] Create tRPC procedure for single A/B test execution
- [ ] Create tRPC procedure for batch test file upload and processing
- [x] Implement test history retrieval procedure
- [x] Implement PDF export functionality
- [x] Implement JSON export functionality
- [x] Add vitest tests for LLM procedures and export functions

### Frontend - Main Testing Interface
- [x] Create elegant landing/home page with feature overview
- [x] Build prompt input form (A version and B version)
- [x] Implement test execution UI with loading states
- [x] Create side-by-side result comparison display with Streamdown rendering
- [x] Add copy-to-clipboard functionality for results
- [ ] Implement result comparison metrics (character count, word count, etc.)

### Frontend - History & Management
- [x] Build test history list view with filtering and sorting
- [x] Create test detail view showing full test information
- [x] Implement delete test record functionality
- [ ] Add search functionality for history records

### Frontend - Export & Batch Testing
- [x] Create export dialog with PDF/JSON format selection
- [ ] Implement batch test file upload interface
- [ ] Build batch test progress tracker
- [ ] Create batch test results summary view
- [ ] Implement batch results export

### Design & UX
- [x] Apply elegant and perfect design style globally
- [x] Ensure responsive design for mobile/tablet/desktop
- [x] Add smooth transitions and micro-interactions
- [x] Implement proper loading states and error handling
- [x] Add success/error notifications

### Deployment
- [ ] Create GitHub repository
- [ ] Push code to GitHub
- [ ] Verify project runs correctly
