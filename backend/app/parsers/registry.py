from pathlib import Path


def parse_txt(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return path.read_text(encoding="latin-1", errors="replace")


def parse(path: Path, ext: str) -> str:
    if ext != ".txt":
        raise ValueError(f"Unsupported file extension: {ext!r}. Only .txt files are accepted.")
    return parse_txt(path)
