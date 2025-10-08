"use client";

import Link from "next/link";
import { useState } from "react";

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-black/90 border-b border-primary/20 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between py-4 px-6">
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            ⚡ EV ChargeMaster
          </h1>
          {/* <ul className="hidden md:flex gap-8 text-sm font-medium">
            <li>
              <a href="#booking" className="hover:text-primary">
                Book Slots
              </a>
            </li>
            <li>
              <a href="#stations" className="hover:text-primary">
                Find Stations
              </a>
            </li>
            <li>
              <a href="#predictions" className="hover:text-primary">
                AI Predictions
              </a>
            </li>
            <li>
              <a href="#carbon" className="hover:text-primary">
                Carbon Report
              </a>
            </li>
          </ul> */}

          <Link
            href="/login"
            className="bg-gradient-to-r from-green-400 to-emerald-500 text-black font-semibold px-5 py-2 rounded-full shadow-lg hover:-translate-y-1 transition"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-40 pb-24 text-center bg-gradient-to-b from-primary/10 to-transparent">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-white to-emerald-500 bg-clip-text text-transparent">
            Never Wait to Charge Again
          </h1>
          <p className="mt-6 text-gray-400 text-lg">
            The most advanced EV charging app with slot booking, real-time
            availability, AI predictions, and carbon tracking. Available on iOS
            and Android.
          </p>

          {/* Mockup */}
          <div className="mt-16 flex justify-center">
            <div className="relative w-64 h-[500px] bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-[2rem] border-8 border-neutral-700 shadow-2xl flex items-center justify-center">
              <div className="w-5/6 h-5/6 bg-neutral-950 rounded-2xl flex flex-col items-center justify-center text-primary text-3xl font-semibold">
                📱
                <p className="mt-2 text-gray-500 text-sm text-center">
                  EV ChargeMaster <br />
                  <span className="text-xs text-gray-600">Live Demo</span>
                </p>
              </div>
            </div>
          </div>

          {/* Download Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-12">
            <Link
              href="https://www.apple.com/app-store/"
              className="flex items-center gap-2 bg-neutral-800 border border-neutral-700 px-6 py-3 rounded-xl hover:bg-neutral-700 transition"
            >
              <span className="text-2xl">📱</span>
              <div>
                <p className="text-xs text-gray-400">Download on the</p>
                <p className="font-semibold">App Store</p>
              </div>
            </Link>
            <Link
              href="https://play.google.com/store"
              className="flex items-center gap-2 bg-neutral-800 border border-neutral-700 px-6 py-3 rounded-xl hover:bg-neutral-700 transition"
            >
              <span className="text-2xl">🤖</span>
              <div>
                <p className="text-xs text-gray-400">Get it on</p>
                <p className="font-semibold">Google Play</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Booking Section */}
      {/* <section id="booking" className="py-24 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold bg-gradient-to-r from-white to-emerald-500 bg-clip-text text-transparent">
              Advanced Slot Booking
            </h2>
            <p className="text-gray-400 mt-2">
              Reserve your charging slot up to 7 days in advance. Never wait in
              line again.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-4">
                Book Your Charging Time
              </h3>
              <p className="text-gray-400 mb-6">
                Choose your preferred station, time, and duration for a smooth
                charging experience.
              </p>
              <ul className="space-y-2 text-gray-400">
                <li>✅ Reserve slots up to 7 days ahead</li>
                <li>✅ Flexible 15-min to 4-hour slots</li>
                <li>✅ Instant confirmation & QR code</li>
                <li>✅ Smart reminders</li>
                <li>✅ Easy cancellations</li>
              </ul>
            </div>

            <div className="bg-neutral-900 p-6 rounded-2xl border border-primary/30">
              <h4 className="text-primary mb-4 font-semibold">
                Quick Booking Interface
              </h4>
              <form className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-primary text-sm font-medium">
                    Station
                  </label>
                  <select className="mt-1 bg-neutral-800 text-white p-3 rounded-md w-full border border-neutral-700">
                    <option>Tesla Supercharger - Mall Road</option>
                    <option>Tata Power - City Center</option>
                    <option>Ather Grid - Tech Park</option>
                  </select>
                </div>
                <div>
                  <label className="text-primary text-sm font-medium">
                    Date
                  </label>
                  <input
                    type="date"
                    className="mt-1 bg-neutral-800 text-white p-3 rounded-md w-full border border-neutral-700"
                    defaultValue="2025-10-08"
                  />
                </div>
                <div>
                  <label className="text-primary text-sm font-medium">
                    Time
                  </label>
                  <select className="mt-1 bg-neutral-800 text-white p-3 rounded-md w-full border border-neutral-700">
                    <option>10:00 AM - Available</option>
                    <option>11:30 AM - Not Available</option>
                    <option>2:00 PM - Available</option>
                  </select>
                </div>
                <div>
                  <label className="text-primary text-sm font-medium">
                    Duration
                  </label>
                  <select className="mt-1 bg-neutral-800 text-white p-3 rounded-md w-full border border-neutral-700">
                    <option>30 minutes</option>
                    <option>1 hour</option>
                    <option>2 hours</option>
                  </select>
                </div>
              </form>
              <button className="w-full mt-6  bg-emerald-500 text-black font-semibold py-3 rounded-lg hover:-translate-y-1 transition">
                Book Slot Now - ₹120
              </button>
            </div>
          </div>
        </div>
      </section> */}
    </main>
  );
}
