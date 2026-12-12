import sqlite3

connection = sqlite3.connect("staybnb.db")

print("DATABASE VERIFICATION")
print("=====================")

tables = connection.execute(
    "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
).fetchall()

for table in tables:
    print("✓", table[0])

print("\nTotal tables:", len(tables))

connection.close()
