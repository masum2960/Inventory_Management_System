# InventoryHub — Inventory Management System

**COM661 – Full-Stack Strategies and Development | Ulster University**

InventoryHub is a full-stack web application for managing products, suppliers, categories, users and inventory stock. It brings everyday inventory operations and reporting into one place, helping users monitor stock levels, maintain product records and review stock movement history.

The Flask REST API was developed for Coursework 1 (CW1). Coursework 2 (CW2) extends the project with an Angular frontend that communicates with the existing backend and MongoDB database.

## Quick links

[Features](#features) · [Getting started](#getting-started) · [Demo administrator setup](#6-create-a-local-demo-administrator) · [API overview](#api-overview) · [Testing](#testing-and-production-build) · [Documentation](#compodoc-documentation)

| Local service | Address |
| --- | --- |
| Angular application | [localhost:4200](http://localhost:4200) |
| Flask REST API | [127.0.0.1:5001](http://127.0.0.1:5001) |
| MongoDB | `mongodb://localhost:27017` |
| Compodoc (when running) | [localhost:8080](http://localhost:8080) |

## Features

| Area | Functionality |
| --- | --- |
| Dashboard | Product totals, stock quantities, retail and cost values, low-stock and out-of-stock indicators, suppliers on hold, product gallery, category and warehouse charts, supplier sales, upcoming batch expiries and recent stock movements. |
| Products | Create, view, update and delete products, search by name, paginate records and view low-stock products. |
| Stock management | Record stock movements by warehouse, update quantities and review stock movement history. |
| Categories | Browse, search, add, edit and delete product categories. |
| Suppliers | Browse, search, add, edit and delete supplier records, including contact information and status. |
| Users | Register staff accounts, sign in, sign out and manage user details through administrator-only operations. |
| Documentation | Compodoc technical reference for Angular components, services, interfaces and configuration. |

Management operations are subject to the permissions enforced by the backend API.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | Angular 22, TypeScript, HTML, CSS, Bootstrap, RxJS |
| Backend | Python, Flask, PyMongo |
| Database | MongoDB |
| Authentication | HTTP Basic Authentication, PyJWT, Werkzeug password hashing |
| Development and testing | Visual Studio Code, Postman, MongoDB Compass, Git and GitHub |
| Documentation | Compodoc and JSDoc |

## Project structure

```text
Inventory_Management_System/
├── inventory_backend/
│   ├── blueprints/              # Authentication and resource API endpoints
│   ├── inventory_datasets/      # Sample MongoDB data
│   ├── app.py                  # Flask application and blueprint registration
│   ├── config.py               # Environment configuration
│   ├── decorators.py           # Authentication and role checks
│   ├── extensions.py           # MongoDB connection
│   ├── helpers.py              # Shared helper functions
│   ├── generate_hash.py        # Password hashing helper
│   ├── import_data.py           # Dataset import script
│   ├── .env.example            # Example environment configuration
│   └── requirements.txt       # Python dependencies
├── inventory-frontend/
│   ├── documentation/          # Generated Compodoc HTML documentation
│   ├── public/                 # Product illustrations and other assets
│   ├── src/
│   │   ├── app/
│   │   │   ├── categories/
│   │   │   ├── dashboard/
│   │   │   ├── login/
│   │   │   ├── products/
│   │   │   ├── register/
│   │   │   ├── services/
│   │   │   ├── suppliers/
│   │   │   ├── users/
│   │   │   ├── app.ts
│   │   │   ├── app.config.ts
│   │   │   └── app.routes.ts
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── package.json
│   ├── package-lock.json
│   ├── proxy.conf.json
│   └── tsconfig.doc.json
├── .gitignore
└── README.md
```

## Getting started

### Requirements

- Python 3 and pip
- A Node.js version compatible with Angular 22, and npm (the project specifies npm 11.20.0)
- MongoDB running locally at `mongodb://localhost:27017`
- Git (if cloning the repository)

The commands below are written for Windows PowerShell. Run the backend and frontend in separate terminals.

### 1. Clone the repository

```powershell
git clone https://github.com/masum2960/Inventory_Management_System.git
cd Inventory_Management_System
```

If the project has already been downloaded, open its main folder instead.

### 2. Set up the backend

From the main project folder:

```powershell
python -m venv .venv
cd inventory_backend
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Create a local `.env` file inside `inventory_backend` using `.env.example` as a template. If you already have a working `.env`, keep it rather than overwriting it.

```powershell
Copy-Item .env.example .env
```

Replace the example `SECRET_KEY` value with a long, randomly generated secret. Do not commit the real `.env` file. You can generate a random value with:

```powershell
..\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(32))"
```

Paste the generated value into the `SECRET_KEY` setting in `.env`.

### 3. Import the sample dataset

Start the local MongoDB service before importing the data. The application uses the `inventory_management` database.

```powershell
..\.venv\Scripts\python.exe import_data.py
```

The supplied sample dataset contains products, categories, suppliers and users (100 records in each collection). Stock movements are stored within product documents. The backend also uses a token blocklist collection for JWT revocation.

**Note:** The import script is intended for initial setup or refreshing sample data. It can replace existing records with matching IDs and rejects unexpected existing IDs. Back up an existing database before importing; do not rerun the import just to start the application.

### 4. Run the backend

From `inventory_backend`:

```powershell
..\.venv\Scripts\python.exe app.py
```

If Flask and the other Python dependencies are already installed in your active Python environment, you can simply run:

```powershell
python app.py
```

The backend runs at [http://127.0.0.1:5001](http://127.0.0.1:5001). The REST API uses the `/api/v1.0` prefix.

### 5. Set up and run the frontend

Open a new terminal in the main project folder:

```powershell
cd inventory-frontend
npm.cmd ci
npm.cmd start
```

Open [http://localhost:4200](http://localhost:4200) in your browser. The Angular development server uses the configured `proxy.conf.json` to forward `/api` requests to Flask on port 5001.

### 6. Create a local demo administrator

A fresh installation can be demonstrated without knowing the original developer's login details. The supplied dataset contains password hashes, not a list of plaintext passwords. No shared administrator password is published in this repository.

**Register a test account** using the registration page at [http://localhost:4200](http://localhost:4200). For a fresh local database, use the following example details:

| Field | Value |
| --- | --- |
| User ID | `DEMO-ADMIN` |
| Full name | Demo Administrator |
| Email | `demo.admin@example.com` |
| Password | Choose a unique, local-only password (at least 8 characters) |
| Confirm password | Enter the same password |

If the ID or email is already in use, choose a different one and adjust the command below accordingly. New accounts are registered as `staff` by design.

**Enable administrator access on your own local demonstration database only.** After registration succeeds, open a third PowerShell terminal in the main project directory, then run:

```powershell
cd inventory_backend
..\.venv\Scripts\python.exe -c "from pymongo import MongoClient; db=MongoClient('mongodb://localhost:27017')['inventory_management']; result=db.users.update_one({'user_id':'DEMO-ADMIN','email':'demo.admin@example.com'},{'`$set':{'role':'admin'}}); print('Accounts matched:', result.matched_count)"
```

> The expected output is `Accounts matched: 1`. If it reports `0`, verify that registration succeeded and that the ID and email match. This command changes only the role of the specified existing account; it does not create an account, reveal a password or modify other users. Use it only on a database you own or administer. Do not enable unrestricted administrator registration in the application.

**Alternative using MongoDB Compass:** Connect to `mongodb://localhost:27017`, open `inventory_management` → `users`, find the newly registered demo account by its `user_id` and email, edit its `role` field from `staff` to `admin`, and save the document. This has the same effect as the command above; use either method, not both.

Return to the application and log in with:

| Credential | Value |
| --- | --- |
| Username | `DEMO-ADMIN` (or the ID you registered) |
| Password | The password you chose during registration |

If already signed in, log out and sign in again so the frontend receives the updated role. The administrator can then access the Users page and perform authorised inventory management operations. To demonstrate staff permissions, register a separate account and leave its role unchanged.

**Important:** Import the sample dataset before registering the demo account. Do not rerun `import_data.py` after adding accounts or other records without reviewing its existing-ID checks and backing up your data. Never use a real or reused password for a demonstration account.

## Application architecture

```text
Browser / Angular frontend (localhost:4200)
                  |
           Angular HttpClient
                  |
          /api development proxy
                  |
      Flask REST API (localhost:5001)
                  |
               PyMongo
                  |
       MongoDB (localhost:27017)
```

Angular standalone components separate the application into individual pages, with TypeScript handling application logic, HTML defining templates and CSS controlling presentation. The root `App` component manages page navigation, while the shared `Auth` service manages authentication headers and the current user role.

The Flask backend separates API functionality into blueprints for authentication, products, categories, suppliers and users. It handles request validation, authentication, permissions and database operations.

## API overview

All endpoints below are relative to `/api/v1.0`. Full endpoint details are included in the coursework API summary and backend blueprint files.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/register` | Register a new staff account |
| POST | `/login` | Authenticate a user |
| POST | `/logout` | Revoke a JWT using Bearer authentication |
| GET, POST | `/products` | List or create products |
| GET, PUT, DELETE | `/products/<product_id>` | Retrieve, update or delete a product |
| GET | `/products/search` | Search products |
| GET | `/products/low-stock` | Retrieve low-stock products |
| PUT | `/products/<product_id>/stock` | Record a stock update |
| GET | `/products/<product_id>/stock-movements` | Retrieve stock history |
| GET, POST | `/categories` | List or create categories |
| GET, PUT, DELETE | `/categories/<category_id>` | Retrieve, update or delete a category |
| GET, POST | `/suppliers` | List or create suppliers |
| GET, PUT, DELETE | `/suppliers/<supplier_id>` | Retrieve, update or delete a supplier |
| GET | `/users` | List users (admin) |
| GET, PUT, DELETE | `/users/<user_id>` | Retrieve, update or delete a user (admin) |

### Authentication and permissions

The Angular frontend uses HTTP Basic Authentication. After successful login, the authentication header and user role are held in memory by the `Auth` service. The frontend logout clears this local session. The backend also supports JWT Bearer authentication and a separate JWT revocation endpoint.

New registrations receive the staff role. Sensitive management operations are checked against the user's role by the backend, and passwords are stored as hashes rather than plaintext. HTTP Basic Authentication must use HTTPS in a deployed environment; the current HTTP setup is for local coursework development only.

## Testing and production build

Development testing included API requests in Postman, manual frontend functional checks, and an Angular production build. The coursework testing summary records the expected outcomes, observed results and known limitations.

| Evidence | Result |
| --- | --- |
| CW1 Postman API testing | 33 passing assertions, 0 failures (previously recorded run) |
| Frontend functional checks | Completed on the local development application |
| Angular production build | Successfully generated; recorded initial bundle size 694.46 kB |
| Compodoc documentation coverage | 100% across 12 detected entities (210/210 documented statements) |

To generate the production build, run from `inventory-frontend`:

```powershell
npm.cmd run build
```

The compiled output is generated under `dist/inventory-frontend/`. The production build is separate from the development server; a deployed frontend would need an appropriate API routing configuration.

The project also includes generated Angular unit test files and a test command (`npm.cmd test`). The documentation coverage figure is not automated test coverage, and a successful production build does not establish that all unit tests pass.

## Compodoc documentation

The generated documentation is available in [inventory-frontend/documentation](inventory-frontend/documentation/). It includes the component structure, methods, properties, service information and documentation coverage.

To regenerate and serve the documentation, run from `inventory-frontend`:

```powershell
npx.cmd compodoc -p tsconfig.doc.json -n "InventoryHub Documentation" -s
```

Open [http://localhost:8080](http://localhost:8080) and select **Documentation coverage**.

## Limitations and future improvements

- Navigation currently uses the root component's page state rather than a complete Angular Router configuration.
- The low-stock endpoint returns a reduced set of product fields, so category and price information may be missing in the filtered table.
- The dashboard's out-of-stock indicator is calculated, but selecting its card does not currently apply the out-of-stock filter through the root component.
- Further automated frontend testing, improved reporting and production-ready session security would be useful future improvements.

## Repository and development notes

Keep `.env`, Python virtual environments, `__pycache__`, `node_modules`, Angular caches, build output and large submission archives out of Git. Add `.venv/` to the root `.gitignore` before staging changes if a local virtual environment is created. The included dataset is intended for demonstration; do not publish real customer information, real password hashes, reused passwords or private credentials. If any credential was previously committed, rotate it and review the repository history.

## Project reflection

Developing InventoryHub provided practical experience with Angular components, TypeScript, REST API integration, MongoDB, authentication, frontend design, testing and technical documentation. Building the frontend on top of the existing API helped connect the two parts of the full-stack development process into a single working application.

This repository is an academic coursework project intended for local development and demonstration.
