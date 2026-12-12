from app.database import Base, engine
from app import models

Base.metadata.create_all(bind=engine)

print("Staybnb database initialized successfully.")
print("\nCreated database tables:")

for table in Base.metadata.sorted_tables:
    print(f"- {table.name}")
