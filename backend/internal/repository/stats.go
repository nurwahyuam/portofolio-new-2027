package repository

import (
	"time"

	"portfolio/backend/internal/model"
)

func (r *Repository) AddView(v *model.PageView) error { return r.db.Create(v).Error }

func (r *Repository) totals(since *time.Time) (model.StatTotals, error) {
	var t model.StatTotals
	q := r.db.Table("page_views").Select("COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors")
	if since != nil {
		q = q.Where("created_at >= ?", *since)
	}
	err := q.Scan(&t).Error
	return t, err
}

// Stats aggregates page views; lists and the daily series cover the last `days` days (incl. today).
func (r *Repository) Stats(days int) (model.StatsView, error) {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	from := today.AddDate(0, 0, -(days - 1))
	v := model.StatsView{Days: days, Daily: []model.StatDay{}, TopPages: []model.StatCount{},
		Referrers: []model.StatCount{}, Devices: []model.StatCount{}}

	d7, d30 := today.AddDate(0, 0, -6), today.AddDate(0, 0, -29)
	var err error
	if v.Today, err = r.totals(&today); err != nil {
		return v, err
	}
	if v.Last7, err = r.totals(&d7); err != nil {
		return v, err
	}
	if v.Last30, err = r.totals(&d30); err != nil {
		return v, err
	}
	if v.All, err = r.totals(nil); err != nil {
		return v, err
	}

	var rows []model.StatDay
	if err = r.db.Raw("SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS `date`, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors "+
		"FROM page_views WHERE created_at >= ? GROUP BY `date` ORDER BY `date`", from).Scan(&rows).Error; err != nil {
		return v, err
	}
	byDate := map[string]model.StatDay{}
	for _, d := range rows {
		byDate[d.Date] = d
	}
	for i := 0; i < days; i++ {
		d := from.AddDate(0, 0, i).Format("2006-01-02")
		if x, ok := byDate[d]; ok {
			v.Daily = append(v.Daily, x)
		} else {
			v.Daily = append(v.Daily, model.StatDay{Date: d})
		}
	}

	if err = r.db.Raw("SELECT path AS name, COUNT(*) AS views FROM page_views WHERE created_at >= ? GROUP BY path ORDER BY views DESC LIMIT 10", from).Scan(&v.TopPages).Error; err != nil {
		return v, err
	}
	if err = r.db.Raw("SELECT CASE WHEN referrer = '' THEN 'Direct' ELSE referrer END AS name, COUNT(*) AS views FROM page_views WHERE created_at >= ? GROUP BY name ORDER BY views DESC LIMIT 10", from).Scan(&v.Referrers).Error; err != nil {
		return v, err
	}
	err = r.db.Raw("SELECT device AS name, COUNT(*) AS views FROM page_views WHERE created_at >= ? GROUP BY device ORDER BY views DESC", from).Scan(&v.Devices).Error
	return v, err
}
