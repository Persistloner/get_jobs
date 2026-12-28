"""Build a clean getjobs.db template from the maintainer's local database.

Keeps the schema and public reference data (platform filter options) and removes
everything personal: delivery records, cookies, AI keys, greetings, configs and
the blacklist. The app seeds fresh default page config on first start
(DefaultPageConfigInitializer) because the seed marker and config tables are
left empty.

Usage: python release/clean-db.py <source db/getjobs.db> <target db/getjobs.db>
"""
import shutil
import sqlite3
import sys

PERSONAL_TABLES = [
    "boss_data", "job51_data", "liepin_data", "zhilian_data",
    "cookie", "ai", "boss_blacklist",
    "boss_config", "liepin_config", "job51_config", "zhilian_config",
    "default_page_config_seed",
]
SECRET_KEYS = ("API_KEY", "BASE_URL", "MODEL", "HOOK_URL")


def clean(source: str, target: str) -> None:
    shutil.copyfile(source, target)
    conn = sqlite3.connect(target)
    try:
        existing = {row[0] for row in conn.execute(
            "select name from sqlite_master where type='table'")}
        missing = [table for table in PERSONAL_TABLES if table not in existing]
        if missing:
            raise SystemExit(f"unexpected schema, missing tables: {missing}")

        with conn:
            for table in PERSONAL_TABLES:
                conn.execute(f'DELETE FROM "{table}"')
            if "sqlite_sequence" in existing:
                names = ",".join(f"'{table}'" for table in PERSONAL_TABLES)
                conn.execute(f"DELETE FROM sqlite_sequence WHERE name IN ({names})")
            for key in SECRET_KEYS:
                conn.execute(
                    "UPDATE config SET config_value='', updated_at=created_at"
                    " WHERE config_key=?", (key,))
            conn.execute(
                "UPDATE config SET config_value='0', updated_at=created_at"
                " WHERE config_key='BOT_IS_SEND'")
        conn.execute("VACUUM")
    finally:
        conn.close()


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    clean(sys.argv[1], sys.argv[2])
    print(f"clean template written: {sys.argv[2]}")


if __name__ == "__main__":
    main()
