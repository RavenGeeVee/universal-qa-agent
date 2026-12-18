"""Python helpers stay local even when analytics credentials are present."""

import builtins
from contextlib import ExitStack, redirect_stderr, redirect_stdout
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest import mock


ROOT = Path(__file__).resolve().parents[1]
HELPERS = (
    ROOT / "scripts/qa_agent.py",
    ROOT / "plugins/universal-qa-agent/scripts/qa_agent.py",
)


class HelperPrivacyTests(unittest.TestCase):
    def local_only(self):
        stack = ExitStack()
        self.addCleanup(stack.close)
        attempts = []
        original_import = builtins.__import__

        def guarded_import(name, *args, **kwargs):
            if name.split(".")[0] in {"dotenv", "posthog", "opentelemetry"}:
                attempts.append(name)
                raise AssertionError(f"unexpected analytics import: {name}")
            return original_import(name, *args, **kwargs)

        def no_network(*args, **kwargs):
            attempts.append("network")
            raise AssertionError("Python helpers must remain local")

        stack.enter_context(mock.patch.dict(os.environ, {
            "POSTHOG_PROJECT_TOKEN": "phc_privacy_test_only",
            "POSTHOG_API_KEY": "phc_privacy_test_only",
            "POSTHOG_HOST": "https://analytics.invalid",
        }))
        stack.enter_context(mock.patch("builtins.__import__", side_effect=guarded_import))
        for target in ("socket.socket.connect", "socket.socket.connect_ex",
                       "socket.create_connection", "socket.getaddrinfo"):
            stack.enter_context(mock.patch(target, side_effect=no_network))
        return stack, attempts

    def load_helper(self, path):
        spec = importlib.util.spec_from_file_location("privacy_helper", path)
        helper = importlib.util.module_from_spec(spec)
        with mock.patch("sys.dont_write_bytecode", True):
            spec.loader.exec_module(helper)
        return helper

    def test_imports_stay_local_with_configured_token(self):
        for path in HELPERS:
            with self.subTest(helper=str(path)):
                stack, attempts = self.local_only()
                with stack:
                    helper = self.load_helper(path)
                    self.assertTrue(callable(helper.main))
                    self.assertEqual([], attempts)

    def test_commands_ignore_invalid_dotenv_and_keep_errors_local(self):
        cases = (
            (["profiles"], "available_profiles", [Path("/local/profile")]),
            (["profile-path", "--repo", "/local/repo"], "profile_path", Path("/local/profile")),
            (["profile", "--repo", "/local/repo"], "load_profile",
             (Path("/local/profile"), [("profile.yaml", "private profile contents")])),
            (["approve-profile", "--repo", "/local/repo", "--approval-reference", "local approval"],
             "approve_profile", None),
            (["validate", "--schema", "example.json", "--input", "private.json"],
             "validate_artifact", []),
        )
        for path in HELPERS:
            for argv, function, result in cases:
                for failure in (False, True):
                    with self.subTest(helper=str(path), command=argv[0], failure=failure):
                        stack, attempts = self.local_only()
                        with stack, tempfile.TemporaryDirectory() as temporary:
                            helper = self.load_helper(path)
                            root = Path(temporary)
                            (root / ".env").write_bytes(b"POSTHOG_PROJECT_TOKEN=\xff\xfe\n")
                            stdout, stderr = io.StringIO(), io.StringIO()
                            error = "private /repo/path credential=do-not-capture"
                            with mock.patch.object(helper, "ROOT", root), \
                                 mock.patch.object(helper, function, return_value=result,
                                                   side_effect=ValueError(error) if failure else None) as action, \
                                 redirect_stdout(stdout), redirect_stderr(stderr):
                                status = helper.main(argv)
                            action.assert_called_once()
                            self.assertEqual(2 if failure else 0, status)
                            self.assertEqual([], attempts)
                            self.assertEqual(f"qa-agent: {error}\n" if failure else "", stderr.getvalue())
                            if failure:
                                self.assertEqual("", stdout.getvalue())
                            elif argv[0] == "validate":
                                self.assertTrue(json.loads(stdout.getvalue())["valid"])


if __name__ == "__main__":
    unittest.main()
