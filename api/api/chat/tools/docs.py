import os

import aiofiles


def save_to_disk(content, directory, filename):
    """Save content to a file in the specified directory. Automatically handles both text and binary content."""
    os.makedirs(directory, exist_ok=True)
    filepath = os.path.join(directory, filename)

    # Determine if content is binary or text
    if isinstance(content, bytes):
        mode = "wb"
    elif isinstance(content, str):
        mode = "w"
    else:
        raise ValueError("Content must be either a string or bytes")

    with open(filepath, mode, encoding=None if mode == "wb" else "utf-8") as file:
        file.write(content)


async def save_to_disk_async(content, directory, filename):
    """Save content to a file in the specified directory asynchronously. Handles both text and binary content."""
    os.makedirs(directory, exist_ok=True)
    filepath = os.path.join(directory, filename)

    # Determine if content is binary or text
    if isinstance(content, bytes):
        mode = "wb"
    elif isinstance(content, str):
        mode = "w"
    else:
        raise ValueError("Content must be either a string or bytes")

    async with aiofiles.open(filepath, mode) as file:
        await file.write(content)


def chunk_by_heuristic(document_elements, chars_per_page=99999):
    """Chunk document elements by a simple character count heuristic."""
    current_chunk = []
    current_chars = 0
    for element in document_elements:
        text = element.text.strip()
        if text:
            if current_chars + len(text) > chars_per_page:
                yield current_chunk
                current_chunk = []
                current_chars = 0
            current_chunk.append(text)
            current_chars += len(text)
    if current_chunk:  # Yield any remaining content as the last chunk
        yield current_chunk


def extract_elements(document):
    """Yield document elements, including paragraphs in tables, headers, and footers."""
    for paragraph in document.paragraphs:
        yield paragraph
    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    yield paragraph
    for section in document.sections:
        for header in section.header.paragraphs:
            yield header
        for footer in section.footer.paragraphs:
            yield footer
