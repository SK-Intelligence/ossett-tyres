"""Vercel Function entry point for the existing public MOT and tax check."""

from server import Handler


class handler(Handler):
    """Reuse the validated, bounded DVLA handler contract."""

    trust_real_ip = True

    def log_message(self, _format, *args):
        del args
