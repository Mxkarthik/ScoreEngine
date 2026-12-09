# Kreeda Scoring Engine V1

An Microservice Score Calculation System for Efficient Calculation of Real Time Cricket Score

---

## 1. Introduction and Objective

The Kreeda Scoring Engine is an independent microservice responsible
for calculating cricket scores, maintaining player statistics and
tracking match progress.

Whenever a delivery is completed, the Kreeda Main Backend sends
the delivery information to the scoring engine. The engine applies
cricket rules, calculates the updated score, maintains player
statistics and stores the individual delivery record.

The primary objective is to separate cricket-specific business
logic from the main backend and establish a reliable, modular
and extensible foundation for future cricket scoring development.

---

## 2. System Architecture

```text
              Kreeda Main Backend
                       |
                       | REST API
                       v
           Kreeda Scoring Microservice
                       |
              Request Validation
                       |
              Scoring Controller
                       |
               Scoring Service
                       |
          +------------+------------+
          |                         |
    Cricket Rules             Player Statistics
          |                         |
          +------------+------------+
                       |
                       v
              MongoDB Database
                       |
          +------------+------------+
          |                         |
    Current Match State       Delivery History
```

The main backend manages the wider Kreeda platform, while the
scoring microservice independently manages cricket calculations
and scoring data.

### Key Engineering Decisions

| Design | Purpose |
| :--- | :--- |
| Independent Microservice | Separates scoring from the main backend. |
| Modular Cricket Rules | Makes individual calculations reusable and maintainable. |
| Separate Database | Maintains independent ownership of scoring data. |
| Idempotency | Prevents repeated deliveries from increasing the score twice. |
| Database Transactions | Saves delivery history and match updates together. |
| Concurrency Control | Prevents conflicting simultaneous score updates. |
| Incremental Scoring | Updates scores without recalculating the entire match history. |

### Technology Stack

| Technology | Purpose |
| :--- | :--- |
| Node.js | Application runtime |
| Express.js | REST API framework |
| MongoDB | Persistent scoring data |
| Mongoose | Database modeling and operations |
| Zod | Request validation |
| JavaScript | Application development using CommonJS |
| Node.js Test Runner | Automated testing |
| Postman | API testing and validation |
| Git | Version control |

### Project Structure

```text
ScoreEngine/
├── bin/                 # Server startup
├── docs/                # Additional documentation
├── scripts/             # Supporting scripts
├── src/
│   ├── config/          # Database configuration
│   ├── constants/       # Cricket constants
│   ├── controllers/     # HTTP request handling
│   ├── helpers/         # Supporting helper functions
│   ├── middlewares/     # Request validation
│   ├── models/          # Database models
│   ├── routes/          # API routing
│   ├── rules/           # Independent cricket rules
│   ├── services/        # Scoring business logic
│   ├── utils/           # Reusable CRUD utilities
│   └── app.js           # Express application
├── tests/
│   ├── unit/            # Independent rule testing
│   └── e2e/             # End-to-end API testing
├── postman/             # Postman collection
├── .env.example
├── .gitignore
├── jsconfig.json
├── package.json
├── package-lock.json
└── README.md
```

---

## 3. Repository Setup and Server Startup

### Prerequisites

Ensure the following software is available:

- Node.js (compatible LTS version)
- npm
- Git
- MongoDB Atlas or MongoDB replica set
- Postman

MongoDB must support multi-document transactions.

### Step 1: Clone the Repository

Open the Visual Studio Code terminal and execute:

```powershell
git clone <repository-url> ScoreEngine
cd ScoreEngine
```

Replace `<repository-url>` with the actual repository URL.

If the repository is already cloned, open the project root
directory in Visual Studio Code and skip this step.

### Step 2: Install Dependencies

```powershell
npm ci
```

### Step 3: Configure Environment Variables

Create the environment configuration file:

```powershell
Copy-Item .env.example .env
```

Skip this command if a working `.env` file already exists.

Configure the following environment variables:

```env
PORT=5001
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=kreeda_scoring
```

| Variable | Description |
| :--- | :--- |
| PORT | Port on which the microservice runs |
| NODE_ENV | Application execution environment |
| MONGODB_URI | MongoDB connection string |
| MONGODB_DB_NAME | Independent scoring database |

Use a valid MongoDB connection string and a dedicated development
database.

**Important:** Never commit the `.env` file or database credentials
to the Git repository.

### Step 4: Start the Development Server

```powershell
npm run dev
```

Expected terminal output:

```text
MongoDB connected: kreeda_scoring
Scoring models and indexes initialized
Transaction-capable MongoDB topology detected
Kreeda Scoring Engine running on port 5001
```

The development server automatically restarts whenever source
files are modified.

### Base URL

```text
http://localhost:5001
```

### Start Without Automatic Restart

```powershell
npm start
```

### Stop the Server

Press `Ctrl + C` in the running terminal.

---

## 4. Tests Performed and Results

The scoring engine has been tested to verify cricket calculations,
database operations, API functionality, duplicate protection
and concurrent delivery processing.

### 4.1 Unit Testing

Unit tests independently verify cricket calculation functions.

```powershell
node --test tests/unit/cricket.rules.test.js
```

Scenarios covered:

- Run and boundary calculations.
- Wide, no-ball, bye and leg-bye calculations.
- Legal delivery validation.
- Wicket validation and attribution.
- Over completion.
- Strike rotation.
- Batting and bowling statistics.
- Strike rate and economy calculations.
- Invalid cricket scoring combinations.

### 4.2 End-to-End Testing

End-to-end tests verify the complete scoring workflow through
the REST APIs and MongoDB database.

Keep the microservice running and execute the following command
in a separate terminal:

```powershell
node --test tests/e2e/scoring.e2e.test.js
```

Scenarios covered:

- Match initialization.
- Duplicate match initialization.
- Complete delivery scoring workflow.
- Duplicate delivery prevention.
- Conflicting delivery identifiers.
- Concurrent identical delivery submissions.
- Concurrent conflicting delivery submissions.
- Outdated match versions.
- Invalid scoring requests.
- Match retrieval.
- Innings transition and match completion.

### 4.3 Regression Testing

Regression testing verifies that existing functionality continues
to work after implementation changes.

To execute the complete automated test suite:

```powershell
npm test
```

### 4.4 Verified Test Results

Last verified: 9 December 2026.

| Testing Category | Executed | Passed | Failed |
| :--- | ---: | ---: | ---: |
| Unit Testing | 34 | 34 | 0 |
| Integration Testing | Not run separately | - | - |
| Mutation Testing | Not run | - | - |
| End-to-End Testing | 12 | 12 | 0 |
| Regression Testing | 80 | 80 | 0 |
| **Total Historical Executions** | **126** | **126** | **0** |

### Latest Complete Test Suite

```text
Total Tests       : 46
Tests Passed      : 46
Tests Failed      : 0
Tests Cancelled   : 0
Tests Skipped     : 0
Execution Time    : 4.27 seconds
Pass Rate         : 100%
```

### Testing Summary

- Unique automated test cases: 46
- Total historical test executions: 126
- Successful executions: 126
- Failed executions: 0
- Postman collection: Validated

Regression executions represent reruns of existing test cases,
not additional unique test cases.

The E2E tests exercise real MongoDB integration. However, a
separate integration test suite has not yet been executed.

### Concurrency Verification

Ten identical delivery requests were submitted concurrently
to verify duplicate scoring protection.

| Metric | Result |
| :--- | ---: |
| Concurrent Requests | 10 |
| Runs Per Request | 6 |
| Applied Scoring Effects | 1 |
| Duplicate Requests | 9 |
| Final Score | 6 |
| Incorrect Additional Runs | 0 |

Conflicting concurrent requests were also tested to verify that
two deliveries cannot overwrite the same match version.

**Important:** Run automated tests against a development database
only. Test records are retained after execution.

---

## 5. Postman Collection and API Validation

The scoring engine provides three primary REST API operations:

1. Initialize Match
2. Submit Delivery
3. Get Current Scorecard

Complete request examples, response validation and scoring
workflows are available in the Postman collection.

### Download Postman Collection

[Access Postman Collection - Google Drive](https://drive.google.com/drive/folders/1Swxj2twSfPjxGV-zi7mYMXyy6oQXl9PD?usp=sharing)

Collection file:

```text
Kreeda_Scoring_Engine_V1.postman_collection.json
```

### Step 1: Download the Collection

1. Open the Google Drive link provided above.
2. Download the Postman collection JSON file.
3. Save the file on your local system.

### Step 2: Import into Postman

1. Open the Postman desktop application.
2. Click the Import button.
3. Select the downloaded JSON file.
4. Complete the import.
5. Open the Kreeda Scoring Engine V1 collection from the
   Collections sidebar.

### Step 3: Start the Microservice

Open the project terminal in Visual Studio Code:

```powershell
npm run dev
```

Ensure the microservice is running on port 5001.

### Step 4: Configure Collection Variables

1. Select the imported collection.
2. Open the Variables tab.
3. Verify the following collection variable:

| Variable | Value |
| :--- | :--- |
| baseUrl | http://localhost:5001 |

Save the collection after verifying its configuration.

### Step 5: Execute the Collection

1. Select the imported collection.
2. Click Run collection to open the Collection Runner.
3. Select all requests.
4. Maintain the existing request execution order.
5. Set the number of iterations to 1.
6. Click Run.
7. Review the response status codes and test assertions.

The collection automatically generates a unique match identifier
for every complete collection run.

Requests must be executed in sequence because delivery submissions
depend on the current match state.

### Step 6: Verify Results

Confirm that:

- Match initialization is successful.
- Runs, extras and wickets are calculated correctly.
- Duplicate submissions do not modify the score twice.
- Invalid requests are rejected.
- Outdated match versions are rejected.
- The final scorecard matches the expected result.
- Automated Postman assertions pass.

The Postman collection has been validated during development.

Postman assertion counts are not included in the automated test
totals because the exact runner statistics have not been recorded
in this document.

---

## 6. Implemented in Version 1

Version 1 establishes the core functional foundation of the
Kreeda Scoring Engine.

| Feature | Implementation Status |
| :--- | :--- |
| Independent Scoring Microservice | Implemented |
| Separate MongoDB Database | Implemented |
| Match Initialization | Implemented |
| Delivery Submission | Implemented |
| Current Scorecard Retrieval | Implemented |
| Run and Boundary Calculations | Implemented |
| Wide and No-ball Handling | Implemented |
| Bye and Leg-bye Handling | Implemented |
| Wicket Handling | Implemented |
| Legal Delivery Validation | Implemented |
| Over Completion | Implemented |
| Strike Rotation | Implemented |
| Basic Batting Statistics | Implemented |
| Basic Bowling Statistics | Implemented |
| Innings Transition | Implemented |
| Match Completion | Implemented |
| Individual Delivery History | Implemented |
| Duplicate Delivery Protection | Implemented |
| Concurrent Delivery Protection | Implemented |
| Transactional Database Operations | Implemented |
| Automated Testing | Verified |
| Postman Collection | Validated |

### Independent Cricket Rules

The cricket calculations are separated into eight independent
modules within the `src/rules/` directory.

| Module | Responsibility |
| :--- | :--- |
| runs.rules.js | Run calculations |
| wicket.rules.js | Wicket validation and attribution |
| extras.rules.js | Wide, no-ball, bye and leg-bye calculations |
| delivery.rules.js | Delivery validation and legality |
| over.rules.js | Legal ball counting and over completion |
| strike.rules.js | Batter strike rotation |
| batting.rules.js | Batting performance statistics |
| bowling.rules.js | Bowling performance statistics |

These modules are coordinated by the scoring service, allowing
individual cricket rules to be maintained and extended without
unnecessary changes to unrelated components.

### Database Management

The scoring engine maintains two primary MongoDB collections:

| Collection | Responsibility |
| :--- | :--- |
| matches | Maintains the latest calculated match state. |
| deliveries | Maintains individual delivery records and outcomes. |

Both collections are updated within a database transaction during
delivery processing to maintain consistency.

### Code Documentation

Each JavaScript source file should maintain the prescribed
documentation format:

- Simple Understanding
- Business Logic
- Summary
- Individual Test Report

Documentation must be updated whenever the implementation changes.
Only verified test results should be recorded.

---

## 7. Remaining Scope and Future Enhancements

Version 1 focuses on basic two-innings, limited-overs cricket
scoring. Advanced scoring functionality and production-scale
verification remain outside the current implementation.

### 7.1 Advanced Cricket Features

- Duckworth-Lewis-Stern (DLS) calculations.
- Super Overs.
- Free-hit enforcement.
- Advanced dismissal rules.
- Advanced penalty-run calculations.
- Competition-specific playing conditions.
- Explicit winner and tie result fields.
- Delivery correction, undo and replay functionality.

### 7.2 Advanced Statistics

- Detailed player performance analytics.
- Historical player statistics.
- Partnership statistics.
- Match performance analysis.
- Advanced team and tournament statistics.

### 7.3 Security and Production Readiness

- Service-to-service authentication.
- Production access controls.
- Request rate limiting.
- Structured monitoring and observability.
- Production deployment configuration.

Until appropriate security controls are implemented, the
microservice should remain restricted to trusted internal
or development environments.

### 7.4 Scalability and Performance

- Performance benchmarking.
- High-concurrency load testing.
- Stress testing and capacity evaluation.
- Multi-instance deployment verification.
- Distributed caching, if required.
- Real-time scorecard distribution.
- Further database optimization based on measured performance.

The current architecture provides a foundation for horizontal
scaling. However, extreme-load capacity and multi-instance
performance have not yet been verified.

### 7.5 Additional Testing

- Dedicated integration testing.
- Mutation testing.
- Database transaction failure testing.
- Extended cricket rule edge-case testing.
- Distributed concurrency testing.

---

## Project Status

| Metric | Result |
| :--- | :--- |
| Current Version | V1 |
| Functional REST APIs | 3/3 |
| Independent Cricket Rules | 8 |
| MongoDB Collections | 2 |
| Unique Automated Test Cases | 46 |
| Total Historical Test Executions | 126 |
| Successful Test Executions | 126 |
| Failed Test Executions | 0 |
| Postman Collection | Validated |
| Functional Status | Verified against implemented test scenarios |

The Kreeda Scoring Engine V1 establishes a modular, independently
maintainable and extensible foundation for future professional
cricket scoring functionality.

---