# DBMS — Normalization & Transactions (Sample)

## Section 1 — Normal Forms
- **1NF**: All attributes contain atomic (indivisible) values; no repeating groups.
- **2NF**: In 1NF and no partial dependency (every non-prime attribute is fully functionally dependent on the whole candidate key).
- **3NF**: In 2NF and no transitive dependency of non-prime attributes on a candidate key.
- **BCNF**: For every non-trivial functional dependency `X → Y`, `X` must be a superkey.

## Section 2 — ACID Properties
- **Atomicity**: All operations in a transaction succeed or none take effect (rollback).
- **Consistency**: Transactions move the database from one valid state to another.
- **Isolation**: Concurrent transactions do not interfere with each other's intermediate states.
- **Durability**: Committed changes persist even after a power loss or crash (via write-ahead logging).
