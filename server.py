#!/usr/bin/env python3
"""
Simple HTTP server for the Water Alliance Dashboard
"""
import http.server
import socketserver
import os
import sys
from pathlib import Path

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Add CORS headers for local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

def main():
    # Change to the directory containing the dashboard files
    dashboard_dir = Path(__file__).parent
    os.chdir(dashboard_dir)
    
    PORT = 8010
    
    # Try to find an available port
    for port in range(8010, 8020):
        try:
            with socketserver.TCPServer(("", port), CustomHTTPRequestHandler) as httpd:
                PORT = port
                break
        except OSError:
            continue
    
    print(f"🌊 Water Alliance Dashboard Server")
    print(f"📊 Serving at: http://localhost:{PORT}")
    print(f"📁 Directory: {dashboard_dir}")
    print(f"🚀 Open your browser and navigate to the URL above")
    print(f"⏹️  Press Ctrl+C to stop the server")
    print("-" * 50)
    
    try:
        with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print(f"\n🛑 Server stopped")
        sys.exit(0)

if __name__ == "__main__":
    main()
