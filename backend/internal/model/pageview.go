package model

import "time"

// PageView stores no IP address: Visitor is a daily-rotating keyed hash.
type PageView struct {
	ID        uint
	Path      string
	Visitor   string
	Referrer  string
	Device    string
	CreatedAt time.Time
}

type StatTotals struct {
	Views    int `json:"views"`
	Visitors int `json:"visitors"`
}

type StatDay struct {
	Date     string `json:"date"`
	Views    int    `json:"views"`
	Visitors int    `json:"visitors"`
}

type StatCount struct {
	Name  string `json:"name"`
	Views int    `json:"views"`
}

type StatsView struct {
	Days      int         `json:"days"`
	Today     StatTotals  `json:"today"`
	Last7     StatTotals  `json:"last7"`
	Last30    StatTotals  `json:"last30"`
	All       StatTotals  `json:"all"`
	Daily     []StatDay   `json:"daily"`
	TopPages  []StatCount `json:"topPages"`
	Referrers []StatCount `json:"referrers"`
	Devices   []StatCount `json:"devices"`
}
