from loop import status  # first, so the phases are timed from here
from rounds.arguments import arguments
from rounds.order import order

# The pool's processes import this file again as they start.
if __name__ == "__main__":
    order(arguments())
