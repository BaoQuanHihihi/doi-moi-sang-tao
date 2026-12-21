import type { TopicDef } from '../../types'

const r = String.raw

export const duLieu: TopicDef = {
  slug: 'du-lieu',
  title: 'Thu thập, tổ chức và biểu diễn dữ liệu',
  skills: [
    {
      slug: 'phan-loai-du-lieu',
      title: 'Phân loại dữ liệu và phát hiện giá trị không hợp lí',
      description: r`Phân biệt dữ liệu là số (số liệu) và dữ liệu không phải là số; phát hiện giá trị không hợp lí trong dãy dữ liệu.`,
      examplePattern: r`Bảng điểm kiểm tra (thang điểm $10$) của tổ 1 có các giá trị $7; 8; 12; 9$. Giá trị nào không hợp lí?`,
      errors: [
        {
          slug: 'nham-so-lieu',
          label: 'Nhầm dữ liệu không phải số với số liệu',
          wrongExample: r`Màu sắc yêu thích (đỏ, xanh) là số liệu vì có $5$ bạn thích màu đỏ`,
          tip: r`Màu sắc là dữ liệu không phải số; còn số bạn chọn mỗi màu (ví dụ $5$) mới là số liệu.`,
        },
        {
          slug: 'bo-qua-gia-tri-vo-li',
          label: 'Không phát hiện giá trị vô lí',
          wrongExample: r`Chiều cao học sinh lớp 6: $145$ cm; $150$ cm; $15$ cm đều hợp lí`,
          tip: r`Đối chiếu với thực tế: học sinh lớp 6 không thể cao $15$ cm, giá trị đó có thể bị ghi nhầm.`,
        },
      ],
    },
    {
      slug: 'bang-thong-ke',
      title: 'Lập và đọc bảng thống kê',
      description: r`Từ dữ liệu ban đầu lập bảng kiểm đếm, bảng thống kê; đọc số liệu từ bảng.`,
      examplePattern: r`Điểm kiểm tra của $10$ bạn: $7; 8; 7; 9; 10; 8; 7; 6; 8; 7$. Lập bảng thống kê.`,
      errors: [
        {
          slug: 'dem-sot-trung',
          label: 'Đếm sót hoặc đếm trùng khi kiểm đếm',
          wrongExample: r`Điểm $7$ xuất hiện $3$ lần`,
          tip: r`Gạch từng giá trị sau khi đếm và kiểm tra tổng số lần bằng số bạn: $1 + 4 + 3 + 1 + 1 = 10$.`,
        },
        {
          slug: 'nham-gia-tri-va-so-lan',
          label: 'Nhầm giá trị với số lần xuất hiện',
          wrongExample: r`Điểm cao nhất là $4$ (vì có $4$ bạn được điểm $7$)`,
          tip: r`Dòng giá trị (điểm) và dòng số lần là hai thứ khác nhau; chỉ tay vào từng dòng khi đọc bảng.`,
        },
      ],
    },
    {
      slug: 'bieu-do-tranh',
      title: 'Đọc và vẽ biểu đồ tranh',
      description: r`Đọc biểu đồ tranh theo quy ước mỗi biểu tượng ứng với một số đơn vị, kể cả nửa biểu tượng.`,
      examplePattern: r`Mỗi biểu tượng quyển sách ứng với $10$ quyển. Lớp 6A có $3$ biểu tượng rưỡi. Lớp 6A quyên góp được bao nhiêu quyển sách?`,
      errors: [
        {
          slug: 'dem-bieu-tuong',
          label: 'Đếm số biểu tượng mà không nhân với giá trị mỗi biểu tượng',
          wrongExample: r`Lớp 6A quyên góp được $3{,}5$ quyển sách`,
          tip: r`Đọc dòng quy ước trước: mỗi biểu tượng là $10$ quyển, nên $3{,}5 \cdot 10 = 35$ quyển.`,
        },
        {
          slug: 'nua-bieu-tuong',
          label: 'Tính nửa biểu tượng như một biểu tượng',
          wrongExample: r`$4 \cdot 10 = 40$ quyển`,
          tip: r`Nửa biểu tượng ứng với một nửa giá trị, tức $5$ quyển: $30 + 5 = 35$ quyển.`,
        },
      ],
    },
    {
      slug: 'bieu-do-cot',
      title: 'Đọc và vẽ biểu đồ cột',
      description: r`Đọc giá trị từng cột theo thang chia của trục đứng, so sánh các cột; vẽ biểu đồ cột từ bảng thống kê.`,
      examplePattern: r`Biểu đồ cột cho biết số học sinh thích từng môn thể thao. Môn nào được thích nhiều nhất, nhiều hơn môn ít nhất bao nhiêu bạn?`,
      errors: [
        {
          slug: 'doc-sai-thang-chia',
          label: 'Đọc sai giá trị vì không xem thang chia của trục đứng',
          wrongExample: r`Mỗi vạch chia ứng với $5$ bạn, cột cao $4$ vạch được đọc là $4$ bạn`,
          tip: r`Xem mỗi vạch trên trục đứng ứng với bao nhiêu trước: $4$ vạch là $4 \cdot 5 = 20$ bạn.`,
        },
        {
          slug: 'chia-truc-khong-deu',
          label: 'Chia trục đứng không đều khi vẽ biểu đồ',
          wrongExample: r`Trục đứng ghi các vạch $0; 5; 15; 20$ cách đều nhau`,
          tip: r`Các vạch phải cách đều và tăng đều: $0; 5; 10; 15; 20$; nếu không, độ cao các cột sẽ sai lệch.`,
        },
      ],
    },
    {
      slug: 'bieu-do-cot-kep',
      title: 'Đọc biểu đồ cột kép',
      description: r`Đọc và so sánh hai bộ dữ liệu trên biểu đồ cột kép theo chú giải.`,
      examplePattern: r`Biểu đồ cột kép biểu diễn số học sinh nam và nữ của các lớp khối 6. Lớp nào có số học sinh nữ nhiều hơn số học sinh nam?`,
      errors: [
        {
          slug: 'nham-chu-giai',
          label: 'Đọc nhầm cột của hai nhóm vì không xem chú giải',
          wrongExample: r`Lớp 6A có $20$ bạn nam, $18$ bạn nữ (thực tế nam $18$, nữ $20$)`,
          tip: r`Đọc chú giải màu trước, rồi chỉ vào đúng màu khi đọc từng số liệu.`,
        },
        {
          slug: 'chi-doc-mot-cot',
          label: 'Chỉ đọc một cột khi cần tổng của cả nhóm',
          wrongExample: r`Lớp 6A có tất cả $20$ học sinh`,
          tip: r`Mỗi lớp có hai cột; số học sinh cả lớp là tổng hai cột: $18 + 20 = 38$ bạn.`,
        },
      ],
    },
    {
      slug: 'phan-tich-du-lieu',
      title: 'Tính toán và rút ra nhận xét từ bảng, biểu đồ',
      description: r`Tìm giá trị lớn nhất, nhỏ nhất, tổng, chênh lệch và nêu nhận xét có căn cứ từ bảng hoặc biểu đồ.`,
      examplePattern: r`Từ biểu đồ số sách đọc mỗi tháng, tính tổng số sách đọc trong ba tháng và cho biết tháng nào đọc nhiều nhất.`,
      errors: [
        {
          slug: 'nhan-xet-khong-can-cu',
          label: 'Đưa ra nhận xét không có căn cứ trong dữ liệu',
          wrongExample: r`Tháng $3$ đọc nhiều sách nhất ($40$ quyển) nên tháng $3$ các bạn học giỏi nhất`,
          tip: r`Nhận xét chỉ dựa trên số liệu có trong biểu đồ; hỏi em: biểu đồ có cho biết kết quả học tập không?`,
        },
        {
          slug: 'chenh-lech-bang-phep-cong',
          label: 'Tính "nhiều hơn bao nhiêu" bằng phép cộng',
          wrongExample: r`Tháng $3$ ($40$ quyển) nhiều hơn tháng $1$ ($25$ quyển) là $65$ quyển`,
          tip: r`Nhiều hơn bao nhiêu là phép trừ: $40 - 25 = 15$ quyển.`,
        },
      ],
    },
  ],
}
