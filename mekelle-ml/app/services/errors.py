class StatsError(ValueError):
    """Raised when the data cannot support the requested calculation.

    The API turns it into a 422 response with the message as the detail.
    """
