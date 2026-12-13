using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Tyrant
{
    internal static class Program
    {
        [STAThread]
        private static void Main(string[] args)
        {
            ApplicationConfiguration.Initialize();
            bool fullscreen = Array.Exists(args, a => string.Equals(a, "--fullscreen", StringComparison.OrdinalIgnoreCase));
            Application.Run(new MainForm(fullscreen));
        }
    }

    internal sealed class MainForm : Form
    {
        private const string VirtualHost = "tyrant.local";
        private const string ResourcePrefix = "TYRANTWWW__";

        private readonly WebView2 _web = new WebView2 { Dock = DockStyle.Fill };
        private bool _fullscreen;
        private Rectangle _restoreBounds;

        public MainForm(bool startFullscreen)
        {
            Text = "TYRANT";
            ClientSize = new System.Drawing.Size(1280, 720);
            MinimumSize = new System.Drawing.Size(800, 600);
            StartPosition = FormStartPosition.CenterScreen;
            KeyPreview = true;
            BackColor = System.Drawing.Color.Black;

            Controls.Add(_web);
            PreviewKeyDown += (_, e) =>
            {
                if (e.KeyCode == Keys.F11 || (e.KeyCode == Keys.Escape && _fullscreen))
                {
                    ToggleFullscreen();
                    e.IsInputKey = true;
                }
            };
            Load += async (_, _) => await InitWebViewAsync(startFullscreen);
        }

        private static string AppDataDir =>
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Tyrant");

        private static string ExtractWwwroot()
        {
            string root = Path.Combine(AppDataDir, "wwwroot");
            var asm = Assembly.GetExecutingAssembly();
            foreach (string name in asm.GetManifestResourceNames())
            {
                if (!name.StartsWith(ResourcePrefix, StringComparison.Ordinal))
                    continue;
                string relative = name.Substring(ResourcePrefix.Length).Replace("__", Path.DirectorySeparatorChar.ToString());
                string dest = Path.Combine(root, relative);
                Directory.CreateDirectory(Path.GetDirectoryName(dest)!);
                using Stream src = asm.GetManifestResourceStream(name);
                if (src == null) continue;
                using var dst = File.Create(dest);
                src.CopyTo(dst);
            }
            return root;
        }

        private async System.Threading.Tasks.Task InitWebViewAsync(bool startFullscreen)
        {
            try
            {
                string wwwroot = ExtractWwwroot();
                string userData = Path.Combine(AppDataDir, "WebView2");
                Directory.CreateDirectory(userData);

                var env = await CoreWebView2Environment.CreateAsync(null, userData);
                await _web.EnsureCoreWebView2Async(env);
                var core = _web.CoreWebView2;

                core.Settings.IsZoomControlEnabled = false;
                core.Settings.AreDefaultContextMenusEnabled = false;
                core.Settings.AreDevToolsEnabled = Debugger.IsAttached;
                core.Settings.IsStatusBarEnabled = false;

                core.SetVirtualHostNameToFolderMapping(
                    VirtualHost, wwwroot, CoreWebView2HostResourceAccessKind.Allow);

                if (startFullscreen)
                    ToggleFullscreen();

                core.Navigate($"https://{VirtualHost}/index.html");
            }
            catch (Exception ex) when (ex is COMException || ex.Message.Contains("WebView2", StringComparison.OrdinalIgnoreCase))
            {
                MessageBox.Show(
                    this,
                    "The Microsoft Edge WebView2 Runtime is required to run TYRANT.\n\n" +
                    "Download it from: https://developer.microsoft.com/en-us/microsoft-edge/webview2/\n\n" +
                    $"Details: {ex.Message}",
                    "TYRANT — WebView2 missing",
                    MessageBoxButtons.OK, MessageBoxIcon.Warning);
                Close();
            }
        }

        private void ToggleFullscreen()
        {
            if (!_fullscreen)
            {
                _restoreBounds = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
                FormBorderStyle = FormBorderStyle.None;
                WindowState = FormWindowState.Maximized;
                _fullscreen = true;
            }
            else
            {
                FormBorderStyle = FormBorderStyle.FixedSingle;
                WindowState = FormWindowState.Normal;
                Bounds = _restoreBounds;
                _fullscreen = false;
            }
        }
    }
}
