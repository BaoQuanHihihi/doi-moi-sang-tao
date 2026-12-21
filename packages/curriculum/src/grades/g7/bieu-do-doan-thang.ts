import type { TopicDef } from '../../types'

const r = String.raw

export const bieuDoDoanThang: TopicDef = {
  slug: 'bieu-do-doan-thang',
  title: 'Biểu đồ đoạn thẳng',
  skills: [
    {
      slug: 'doc-gia-tri',
      title: 'Đọc giá trị trên biểu đồ đoạn thẳng',
      description: r`Đọc giá trị của đại lượng tại từng mốc thời gian; tìm thời điểm có giá trị lớn nhất, nhỏ nhất.`,
      examplePattern: r`Biểu đồ đoạn thẳng biểu diễn nhiệt độ trong ngày. Lúc $13$ giờ nhiệt độ là bao nhiêu? Lúc nào nóng nhất?`,
      errors: [
        {
          slug: 'doc-nham-truc',
          label: 'Đọc nhầm trục ngang với trục đứng',
          wrongExample: r`Lúc $13$ giờ nhiệt độ là $13^\circ\mathrm{C}$`,
          tip: r`Trục ngang là thời điểm, trục đứng là giá trị; từ mốc $13$ giờ dóng lên điểm rồi dóng sang trục đứng.`,
        },
        {
          slug: 'khang-dinh-gia-tri-giua-hai-moc',
          label: 'Khẳng định giá trị giữa hai mốc như số liệu đã đo',
          wrongExample: r`Lúc $10$ giờ $30$ phút nhiệt độ chắc chắn là $27{,}5^\circ\mathrm{C}$`,
          tip: r`Biểu đồ chỉ cho số liệu tại các mốc đã đo; giữa hai mốc chỉ có thể ước lượng, không khẳng định.`,
        },
      ],
    },
    {
      slug: 'xu-huong',
      title: 'Nhận xét xu hướng tăng, giảm trên biểu đồ đoạn thẳng',
      description: r`Nhận biết các đoạn tăng, đoạn giảm, khoảng tăng (giảm) nhanh nhất và nêu xu hướng chung của dữ liệu.`,
      examplePattern: r`Từ biểu đồ số khách tham quan theo tháng, cho biết giữa hai tháng liên tiếp nào số khách tăng nhiều nhất.`,
      errors: [
        {
          slug: 'gia-tri-lon-la-tang-nhanh',
          label: 'Cho rằng mốc có giá trị lớn nhất là chỗ tăng nhiều nhất',
          wrongExample: r`Tháng $6$ có $900$ khách, cao nhất, nên từ tháng $5$ sang tháng $6$ tăng nhiều nhất`,
          tip: r`Tăng nhiều nhất là đoạn có hiệu lớn nhất giữa hai mốc liên tiếp; tính hiệu từng đoạn rồi so.`,
        },
        {
          slug: 'chi-xet-hai-dau',
          label: 'Chỉ so điểm đầu và điểm cuối để kết luận luôn tăng',
          wrongExample: r`Tháng $1$ có $300$ khách, tháng $6$ có $900$ khách nên số khách tăng đều qua các tháng`,
          tip: r`Xét từng đoạn: có thể có tháng giảm ở giữa; “tăng đều” cần mọi đoạn đều đi lên.`,
        },
      ],
    },
    {
      slug: 'tinh-toan-tu-bieu-do',
      title: 'Tính mức thay đổi và tỉ lệ phần trăm thay đổi từ biểu đồ',
      description: r`Tính mức tăng (giảm), tổng, trung bình hoặc tỉ lệ phần trăm thay đổi giữa hai mốc từ số liệu đọc trên biểu đồ.`,
      examplePattern: r`Doanh thu tháng $3$ là $120$ triệu đồng, tháng $4$ là $150$ triệu đồng. Doanh thu tháng $4$ tăng bao nhiêu phần trăm so với tháng $3$?`,
      errors: [
        {
          slug: 'sai-goc-so-sanh',
          label: 'Tính phần trăm thay đổi so với giá trị sau thay vì giá trị trước',
          wrongExample: r`$\frac{30}{150} \cdot 100\% = 20\%$`,
          tip: r`“So với tháng $3$” thì lấy tháng $3$ làm gốc: $\frac{30}{120} \cdot 100\% = 25\%$.`,
        },
        {
          slug: 'lay-gia-tri-moi-lam-muc-tang',
          label: 'Lấy giá trị mới làm mức tăng',
          wrongExample: r`Doanh thu tăng $150$ triệu đồng`,
          tip: r`Mức tăng là hiệu hai giá trị: $150 - 120 = 30$ triệu đồng.`,
        },
      ],
    },
    {
      slug: 'chon-va-ve-bieu-do',
      title: 'Chọn và hoàn thiện biểu đồ đoạn thẳng',
      description: r`Chọn biểu đồ đoạn thẳng cho dữ liệu theo thời gian; lập bảng từ biểu đồ hoặc vẽ, hoàn thiện biểu đồ từ bảng số liệu.`,
      examplePattern: r`Muốn biểu diễn số cây lớp trồng được qua $5$ năm để thấy xu hướng, nên dùng biểu đồ nào? Vẽ biểu đồ đó từ bảng số liệu.`,
      errors: [
        {
          slug: 'chon-sai-loai-bieu-do',
          label: 'Chọn biểu đồ hình quạt cho dữ liệu theo thời gian',
          wrongExample: r`Dùng biểu đồ hình quạt tròn biểu diễn số cây trồng được qua $5$ năm`,
          tip: r`Dữ liệu theo thời gian (năm, tháng) dùng biểu đồ đoạn thẳng để thấy xu hướng tăng, giảm.`,
        },
        {
          slug: 'moc-thoi-gian-khong-deu',
          label: 'Đặt các mốc thời gian không theo đúng khoảng cách',
          wrongExample: r`Các năm $2020$; $2021$; $2023$; $2024$ được đặt cách đều nhau trên trục ngang`,
          tip: r`Khoảng cách trên trục phải đúng với khoảng thời gian; thiếu năm $2022$ thì vẫn chừa chỗ cho nó.`,
        },
      ],
    },
  ],
}
