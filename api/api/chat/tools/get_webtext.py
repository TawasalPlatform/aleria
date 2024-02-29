import asyncio


async def get_webtext(link, browser, timeout=10):
    try:
        page = await browser.new_page()
        await asyncio.wait_for(page.goto(link), timeout)
        content = await page.evaluate("() => document.body.innerText")
        await page.close()
        return content
    except asyncio.TimeoutError:
        print(f"Timeout exceeded while trying to access {link}")
        await page.close()
        return None
    except Exception as e:
        print(f"Failed to retrieve content from {link}: {e}")
        await page.close()
        return None
