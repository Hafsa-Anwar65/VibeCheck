"""VibeCheck knowledge base: a small set of programming concepts.

Each concept has a plain-English explanation, a tiny example and a
practice question. This stands in for a real document store or vector DB.
"""

KNOWLEDGE_BASE = {
    "functions": {
        "title": "Functions",
        "explanation": (
            "A function is a named, reusable block of code. You give it inputs "
            "(parameters), it does some work, and it can give back a result with `return`."
        ),
        "example": "def add(a, b):\n    return a + b\n\nadd(2, 3)  # 5",
        "practice": "Write a function `is_even(n)` that returns True if n is even, otherwise False.",
    },
    "loops": {
        "title": "Loops",
        "explanation": (
            "A loop repeats a block of code. `for` loops go through each item in a "
            "collection; `while` loops keep going as long as a condition is true."
        ),
        "example": "for name in ['Ali', 'Sara']:\n    print('Hello', name)",
        "practice": "Use a for loop to print the numbers 1 to 5, each on its own line.",
    },
    "design_patterns": {
        "title": "Design Patterns",
        "explanation": (
            "Design patterns are well-known, reusable solutions to common software "
            "design problems, such as Singleton, Factory or Observer. They describe "
            "how to structure classes and objects, not a specific line of syntax."
        ),
        "example": "class Config:\n    _instance = None  # Singleton: only one Config object ever exists",
        "practice": "Explain in two sentences when you would use the Singleton pattern.",
    },
    "decorators": {
        "title": "Decorators",
        "explanation": (
            "A decorator is a function that wraps another function to add extra "
            "behaviour (logging, timing, checking permissions) without changing the "
            "original function's code. The `@name` line above a function applies it."
        ),
        "example": (
            "def shout(func):\n"
            "    def wrapper():\n"
            "        return func().upper()\n"
            "    return wrapper\n\n"
            "@shout\n"
            "def greet():\n"
            "    return 'hello'\n\n"
            "greet()  # 'HELLO'"
        ),
        "practice": "Write a decorator `log_call` that prints the function's name every time it is called.",
    },
    "async": {
        "title": "Async / Await",
        "explanation": (
            "`async` code lets your program start a slow task (like a network request) "
            "and do other work while waiting, instead of freezing. `async def` defines "
            "such a function and `await` pauses it until the slow task finishes."
        ),
        "example": (
            "import asyncio\n\n"
            "async def wait_and_say(msg):\n"
            "    await asyncio.sleep(1)\n"
            "    print(msg)\n\n"
            "asyncio.run(wait_and_say('done'))"
        ),
        "practice": "Write an async function that waits 2 seconds with asyncio.sleep and then returns 'ready'.",
    },
    "api_calls": {
        "title": "API Calls",
        "explanation": (
            "An API call is your code asking another service for data over the internet, "
            "usually with an HTTP request like GET (read data) or POST (send data). "
            "The reply is often JSON, which you turn into a Python dict."
        ),
        "example": "import requests\n\nr = requests.get('https://api.github.com')\ndata = r.json()",
        "practice": "What is the difference between a GET request and a POST request? Answer in one line each.",
    },
    "error_handling": {
        "title": "Error Handling",
        "explanation": (
            "Error handling stops your program from crashing when something goes wrong. "
            "Code that might fail goes inside `try`, and `except` decides what to do "
            "if it does fail."
        ),
        "example": "try:\n    x = int('abc')\nexcept ValueError:\n    x = 0",
        "practice": "Wrap `result = 10 / n` in try/except so that n = 0 sets result to None instead of crashing.",
    },
    "list_comprehension": {
        "title": "List Comprehensions",
        "explanation": (
            "A list comprehension builds a new list in one line by looping over "
            "something and optionally filtering it."
        ),
        "example": "squares = [n * n for n in range(5)]  # [0, 1, 4, 9, 16]",
        "practice": "Use a list comprehension to keep only the even numbers from [1, 2, 3, 4, 5, 6].",
    },
}

# Other names people (or the LLM) might use for the same concept.
ALIASES = {
    "function": "functions",
    "loop": "loops",
    "for_loop": "loops",
    "while_loop": "loops",
    "decorator": "decorators",
    "async_await": "async",
    "asyncio": "async",
    "api": "api_calls",
    "api_call": "api_calls",
    "http_requests": "api_calls",
    "try_except": "error_handling",
    "exceptions": "error_handling",
    "list_comprehensions": "list_comprehension",
    "design_pattern": "design_patterns",
}
