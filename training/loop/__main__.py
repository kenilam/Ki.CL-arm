from loop import status  # first, so the start phases are timed from here
from loop.arguments import arguments
from loop.train import train

train(arguments())
